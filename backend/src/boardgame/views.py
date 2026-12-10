# Django imports
import os
import datetime
from urllib.parse import urlparse
from openai import OpenAI

import drf_yasg.utils
import requests
from boardgamegeek import BGGClient
import logging

from django.conf import settings
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from drf_yasg.utils import swagger_auto_schema
from django.db.models import Count, Q
# DRF imports
from rest_framework import mixins, status
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet

# App imports
from . import choices as boardgame_choices
from . import models as boardgame_models
from . import serializers as boardgame_serializers
from . import utils as boardgame_utils
from .filters import UserBoardgameFilter
from plays.models import Play, Player


logger = logging.getLogger(__name__)
bgg = BGGClient(access_token=settings.BGG_ACCESS_TOKEN or None)

# Create your views here.
class BoardGameView(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet,
):
    """Boardgame view set to handle the user endpoints"""
    queryset = boardgame_models.Boardgame.objects.all()
    serializer_class = boardgame_serializers.BoardGameSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAuthenticated,)
    # Define the fields to search and order for
    search_fields = ("name",)
    ordering_fields = ("name", )

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['create', 'destroy', 'update', 'partial_update']:
            return [IsAdminUser()]
        # Else default to IsAdminUser
        return super().get_permissions()

    @action(methods=['get'], detail=False)
    def sync_games_from_bgg(self, request, *args, **kwargs):
        from .services import BGGService
        BGGService().populate_boardgame_database(async_task=True)

        return Response({"detail": "La sincronización ha comenzado en segundo plano."}, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def update_games_from_bgg(self, request, *args, **kwargs):
        from .services import BGGService
        BGGService().update_boardgame_database(async_task=True)

        return Response({"detail": "La actualización ha comenzado en segundo plano."},
                        status=status.HTTP_200_OK)

    @swagger_auto_schema(method='get',
                         request_body=drf_yasg.utils.no_body,
                         responses={status.HTTP_200_OK: boardgame_serializers.HotItemsSerializer()}
                         )
    @action(methods=['get'], detail=False)
    def get_random_games(self, request, *args, **kwargs):
        """Get random games from the database but exclude those liked by the user"""
        user = request.user
        # Get all liked games
        liked_games = boardgame_models.UserBoardgame.objects.filter(
            user=user, liked=True
        ).values_list('boardgame_id', flat=True)
        # Get random games (exclude liked games)
        games = boardgame_models.Boardgame.objects.exclude(id__in=liked_games).order_by('?')[:10]

        # Paginate result
        page = self.paginate_queryset(games)
        if page is not None:
            serialized_data = boardgame_serializers.HotItemsSerializer(
                page, many=True, context={'request': request}
            ).data
            return self.get_paginated_response(serialized_data)

        serialized_data = boardgame_serializers.HotItemsSerializer(
            games, many=True, context={'request': request}
        ).data
        return Response(serialized_data, status=status.HTTP_200_OK)

    @swagger_auto_schema(method='get',
                         request_body=drf_yasg.utils.no_body,
                         responses={status.HTTP_200_OK: boardgame_serializers.HotItemsSerializer()}
                         )
    @action(methods=['get'], detail=False)
    def get_most_played_games(self, request, *args, **kwargs):
        from .services import BGGService
        try:
            games = BGGService().get_most_played()

            # Paginate result
            page = self.paginate_queryset(games)
            if page is not None:
                serialized_data = boardgame_serializers.HotItemsSerializer(
                    page, many=True, context={'request': request}
                ).data
                return self.get_paginated_response(serialized_data)

            serialized_data = boardgame_serializers.HotItemsSerializer(
                games, many=True, context={'request': request}
            ).data
            return Response(serialized_data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(methods=['get'], detail=False)
    def get_newly_added_games(self, request, *args, **kwargs):
        # Get current year
        this_year = datetime.datetime.today().year

        # Get games published in this year
        games = boardgame_models.Boardgame.objects.filter(
            publication_year=this_year
        ).order_by('?')

        # If the current year has no games, try the last one
        if not games.exists():
            games = boardgame_models.Boardgame.objects.filter(
                publication_year=this_year - 1
            ).order_by('?')

        # Paginated response
        page = self.paginate_queryset(games)
        if page is not None:
            serializer = boardgame_serializers.HotItemsSerializer(
                page, many=True, context={'request': request}
            )
            return self.get_paginated_response(serializer.data)

        # If there is no pagination, return all results
        serializer = boardgame_serializers.HotItemsSerializer(
            games, many=True, context={'request': request}
        )
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def get_user_recommended_games(self, request, *args, **kwargs):
        import json
        import re
        import time

        client = OpenAI(
            api_key=os.getenv("OPENROUTER_API_KEY"),
            base_url="https://openrouter.ai/api/v1",
            timeout=45,
            max_retries=0,
        )

        user_games = request.user.games
        likes = list(user_games.filter(liked=True).values_list('boardgame__name', flat=True))
        has = list(user_games.filter(status='owned').values_list('boardgame__name', flat=True))
        most_played = list(
            request.user.plays
            .values_list('boardgame__name', flat=True)
            .annotate(play_count=Count('id'))
            .order_by('-play_count')[:10]
        )

        # The model picks from games that exist in this catalog, so every answer can be shown.
        known_ids = user_games.filter(Q(liked=True) | Q(status__isnull=False)).values_list('boardgame_id', flat=True)
        candidates = list(
            boardgame_models.Boardgame.objects
            .filter(type=boardgame_choices.TYPE_BOARDGAME_KEY)
            .exclude(id__in=known_ids)
            .order_by('-average_rating')
            .values_list('id', 'name')[:120]
        )
        if not candidates:
            return Response([], status=status.HTTP_200_OK)
        catalog = "\n".join(f"{game_id}: {name}" for game_id, name in candidates)

        prompt = f"""
        You are a board game recommendation expert.

        Games the user likes: {likes}
        Games the user already owns: {has}
        Games the user plays the most: {most_played}

        Choose the 5 to 10 games from the CATALOG below that this user would enjoy most,
        based on the three lists above. Only choose from the catalog.

        CATALOG (id: name):
        {catalog}

        Return ONLY a JSON list with the ids of the chosen games, like this: [12, 345, 678]
        Do not use Markdown or code blocks, and do not add any text.
        """

        # Free models are withdrawn or rate-limited now and then: try each configured one in order.
        content = None
        for model in settings.OPENROUTER_MODELS:
            started = time.monotonic()
            try:
                response = client.chat.completions.create(
                    model=model,
                    messages=[{"role": "user", "content": prompt}],
                    # A short answer needs little thinking; this keeps reasoning models fast.
                    extra_body={"reasoning": {"effort": "low", "exclude": True}},
                )
                content = response.choices[0].message.content or ''
                logger.info("OpenRouter model %s answered in %.1f s", model, time.monotonic() - started)
                break
            except Exception as e:
                logger.warning("OpenRouter model %s failed: %s", model, e)
        if content is None:
            return Response({"error": "Error calling OpenRouter API."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        ids = []
        match = re.search(r"\[\s*(\d+\s*,?\s*)+\]", content)
        if match:
            try:
                ids = json.loads(match.group(0))
            except json.JSONDecodeError as e:
                logger.warning("Could not decode the recommended ids: %s", e)

        candidate_ids = {game_id for game_id, _ in candidates}
        by_id = boardgame_models.Boardgame.objects.in_bulk([i for i in ids if i in candidate_ids])
        recommended = [by_id[i] for i in dict.fromkeys(ids) if i in by_id]

        return Response(
            boardgame_serializers.HotItemsSerializer(
                recommended, many=True, context={'request': request}
            ).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def get_status_choices(self, request, *args, **kwargs):
        choices = [{"key": key, "value": value} for key, value in boardgame_choices.BOARDGAME_STATUS_CHOICES]
        return Response(choices)

    @action(detail=False, methods=['get'])
    def get_advanced_recommendations(self, request, *args, **kwargs):
        user = request.user

        # User's most played games
        user_plays = Play.objects.filter(user=user)
        most_played = (
            user_plays.values("boardgame")
            .annotate(play_count=Count("id"))
            .order_by("-play_count")
        )

        most_played_ids = [entry["boardgame"] for entry in most_played]

        # Get categories from those games
        common_categories = (
            boardgame_models.BoardgameCategory.objects.filter(boardgame__id__in=most_played_ids)
            .annotate(count=Count("boardgame"))
            .order_by("-count")
        )

        top_category_ids = [cat.id for cat in common_categories[:3]]  # get top 3 categories

        # Get user's friends (players from shared plays)
        user_player = Player.objects.filter(account_user=user).first()
        if not user_player:
            return Response({"detail": "User player profile not found."}, status=404)

        shared_plays = Play.objects.filter(players=user_player)
        friend_players = (
            Player.objects
            .filter(plays__in=shared_plays)
            .exclude(account_user=user)
            .distinct()
        )

        friend_user_ids = [p.account_user.id for p in friend_players if p.account_user]

        # get games liked/played by friends
        liked_game_ids_by_friends = set(
            boardgame_models.UserBoardgame.objects
            .filter(user__id__in=friend_user_ids, liked=True)
            .values_list("boardgame_id", flat=True)
        )

        # Recommend games not played by user, that match either category or friends’ games
        recommended_games = (
            boardgame_models.Boardgame.objects
            .filter(
                Q(id__in=liked_game_ids_by_friends) |
                Q(categories__id__in=top_category_ids)
            )
            .exclude(id__in=most_played_ids)
            .distinct()
            .annotate(relevance=Count("categories"))
            .order_by("-relevance")[:10]
        )

        return Response(boardgame_serializers.HotItemsSerializer(
            recommended_games, many=True, context={'request': request}
        ).data, status=200)

    @action(detail=True, methods=["get"])
    def get_boardgame_prices(self, request, *args, **kwargs):
        """Returns the boardgame prices, plus shipping, to Spain"""
        boardgame = self.get_object()
        one_day_ago = timezone.now() - datetime.timedelta(days=1)

        # Check if prices have been recently updated
        last_price = boardgame.prices.order_by('-modified').first()
        if last_price and last_price.modified > one_day_ago:
            # The prices are up-to-date
            prices = boardgame.prices.all().values()
            return Response(prices, status=status.HTTP_200_OK)

        # If the prices are not updated, retrieve and store them
        prices = boardgame_utils.get_prices(boardgame)
        return Response(
            boardgame_serializers.BoardgamePriceSerializer(prices, many=True).data,
            status=status.HTTP_200_OK
        )
        # return Response({'detail': 'No data available'}, status=status.HTTP_404_NOT_FOUND)

class BoardGameCategoryView(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet,
):
    """Boardgame view set to handle the user endpoints"""
    queryset = boardgame_models.BoardgameCategory.objects.all()
    serializer_class = boardgame_serializers.CategorySerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAdminUser,)
    pagination_class = None  # Disable pagination for categories
    # Define the fields to search and order for
    search_fields = ("key", "name")
    ordering_fields = ("name", )

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()


class BoardGameTagView(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet,
):
    """Boardgame view set to handle the user endpoints"""
    queryset = boardgame_models.BoardgameTag.objects.all()
    serializer_class = boardgame_serializers.TagSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAdminUser,)
    pagination_class = None  # Disable pagination for tags
    # Define the fields to search and order for
    search_fields = ("key", "name")
    ordering_fields = ("name", )

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()



class UserBoardgameView(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet,
):
    """Boardgame view set to handle the user endpoints"""
    queryset = boardgame_models.UserBoardgame.objects.all()
    serializer_class = boardgame_serializers.UserBoardgameSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAdminUser,)
    # Define the fields to search and order for
    search_fields = ("boardgame__name", "user__first_name",)
    ordering_fields = ("boardgame__name", "user__first_name",)
    filterset_class = UserBoardgameFilter

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve', 'create', 'update', 'partial_update', 'destroy']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()


class BoardgamePriceView(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    GenericViewSet,
):
    """Boardgame view set to handle the user endpoints"""
    queryset = boardgame_models.BoardgamePrice.objects.all()
    serializer_class = boardgame_serializers.BoardgamePriceSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAdminUser,)
    # Define the fields to search and order for
    search_fields = ("boardgame__name",)
    ordering_fields = ("total_price",)

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()
