# Django imports
import os
import datetime
from urllib.parse import urlparse
from openai import OpenAI

import drf_yasg.utils
import requests
from boardgamegeek import BGGClient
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
from .filters import UserBoardgameFilter
from plays.models import Play, Player


bgg = BGGClient()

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
        from .models import UserBoardgame

        print("📍 Entrando en get_user_recommended_games")
        api_key = os.getenv("OPENROUTER_API_KEY")

        client = OpenAI(
            api_key=api_key,
            base_url="https://openrouter.ai/api/v1"
        )

        # Datos de ejemplo
        likes = request.user.games.filter(liked=True).values_list('boardgame__name', flat=True)
        has = request.user.games.filter(status='owned').values_list('boardgame__name', flat=True)
        most_played_qs = (
            request.user.plays
            .values_list('boardgame__name', flat=True)
            .annotate(play_count=Count('id'))
            .order_by('-play_count')[:10]
        )
        most_played = list(most_played_qs)

        # Prompt
        prompt = f"""
        You are a board game recommendation expert with access to the BoardGameGeek (BGG) database.
        
        Here are three lists:
        
        1. Games the user likes: {likes}
        2. Games the user already owns (do NOT include any of these in your recommendation): {has}
        2. Games the user plays the most (do NOT include any of these in your recommendation): {most_played_qs}
        
        Use all three to inform your recommendation.

        Return ONLY a list of 5 to 10 BGG game IDs, in valid JSON format, like this:
        [167791, 148228, 224517]
        
        Do not include any games the user already owns. For example, if "Catan" is in the owned list, do not return its ID (13).
        Do not use Markdown or code blocks. Do not include any names, titles, or explanation. Just return the list of BGG IDs.
        
        If there are no recommendations, return an empty list: []
        """
        try:
            response = client.chat.completions.create(
                model="deepseek/deepseek-chat-v3-0324:free",
                messages=[{"role": "user", "content": prompt}]
            )
            print("Recieved response from OpenRouter")
        except Exception as e:
            print("Error calling API:", str(e))
            return Response({"error": "Error calling OpenRouter API."}, status=500)

        # Extract just the JSON part from the response
        content = response.choices[0].message.content

        match = re.search(r"\[\s*(\d+\s*,?\s*)+\]", content)
        if match:
            json_str = match.group(0)
            try:
                ids = json.loads(json_str)
                print("IDS:", ids)
            except json.JSONDecodeError as e:
                print("Error when decoding json:", str(e))
                ids = []
        else:
            print("A valid JSON list was not found.")
            ids = []

        recommended = []
        for bgg_id in ids:
            # Get the game from the database
            game = boardgame_models.Boardgame.objects.filter(bgg_id=bgg_id).first()
            if game:
                recommended.append(game)

        print('Recommended games:', recommended)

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
            # The prices are up to date
            prices = boardgame.prices.all().values()
            return Response(prices, status=status.HTTP_200_OK)

        # If the prices are not updated, retrieve and store them
        url = 'https://preciosjuegosdemesa.es/api/info'

        if boardgame.bgg_id:
            params = {
                'eid': [boardgame.bgg_id],
                'destination': 'ES',
                'currency': 'EUR',
                'locale': 'es',
                'preferred_language': 'ES'
            }
            response = requests.get(url, params)

            if response.status_code == status.HTTP_200_OK:
                data = response.json()

                # Filtrar precios por país (ES)
                games_es = []
                for item in data.get('items', []):
                    es_prices = [price for price in item.get('prices', []) if
                                 price.get('country') == 'ES']
                    if es_prices:
                        item['prices'] = es_prices  # mantener solo los precios de ES
                        games_es.append(item)

                # Delete previous data
                boardgame.prices.all().delete()

                for item in games_es:
                    for price in item.get('prices', []):
                        store_url = price['link']

                        try:
                            store_response = requests.get(store_url, allow_redirects=True,
                                                          timeout=5)
                            final_url = store_response.url
                            parsed_url = urlparse(final_url)
                            store_name = parsed_url.netloc.replace('www.', '')
                        except requests.RequestException:
                            store_name = None
                            final_url = store_url  # fallback

                        print('Final URL:', final_url)
                        try:
                            boardgame_models.BoardgamePrice.objects.create(
                                boardgame=boardgame,
                                total_price=price['price'],
                                base_price=price['product'],
                                shipping=price.get('shipping') or None,
                                discount=price.get('discount') or None,
                                link=final_url,
                                store_name=store_name,
                                stock=True if price['stock'] == 'Y' else False if price[
                                                                                      'stock'] == 'N' else None
                            )
                        except Exception as e:
                            print(f"Error creating price for {boardgame.name}: {e}")
                            continue

                prices = boardgame.prices.all()
                return Response(
                    boardgame_serializers.BoardgamePriceSerializer(prices, many=True).data,
                    status=status.HTTP_200_OK
                )
        return Response({'detail': 'No data available'}, status=status.HTTP_404_NOT_FOUND)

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
