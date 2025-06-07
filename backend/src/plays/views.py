# Django imports
from datetime import datetime

from boardgame import models as boardgame_models
from django.db import transaction
from django.db.models import Count, Q
from django.db.models.functions import TruncMonth
from django_filters.rest_framework import DjangoFilterBackend
from drf_yasg.utils import swagger_auto_schema
from textwrap import wrap
from plays import models as plays_models
from plays import serializers as plays_serializers
from plays import utils as play_utils
from plays.models import Player, Play
# DRF imports
from rest_framework import mixins, status
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet


class PlayView(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet
):
    queryset = plays_models.Play.objects.all().order_by('-date')
    serializer_class = plays_serializers.PlaySerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAuthenticated,)
    # Define the fields to search and order for
    filterset_fields = ("user", "players")
    search_fields = ("name", "user")
    ordering_fields = ("name", "user")

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve', 'update', 'destroy', 'partial_update']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()

    @action(methods=['get'], detail=False)
    def get_games_played(self, request, *args, **kwargs):
        return Response(request.user.plays.count(), status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def get_games_won(self, request, *args, **kwargs):
        count = 0
        player = plays_models.Player.objects.filter(account_user=request.user).first()
        if player:
            count = player.wins.count()
        return Response(count, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def get_best_score(self, request, *args, **kwargs):
        best_score = 0
        best_score_obj = plays_models.PlayerScore.objects.filter(
            player__account_user=request.user
        ).order_by('-total_score', '-play__date').first()

        if best_score_obj:
            best_score = best_score_obj.total_score

        return Response(best_score, status=status.HTTP_200_OK)

    @swagger_auto_schema(method='post',
                         request_body=plays_serializers.FullPlaySerializer(),
                         responses={status.HTTP_201_CREATED: plays_serializers.PlaySerializer()})
    @action(methods=['post'], detail=False)
    def create_full_game(self, request, *args, **kwargs):
        user = request.user
        data = request.data

        with transaction.atomic():
            play = plays_models.Play.objects.create(
                user=user,
                boardgame=boardgame_models.Boardgame.objects.get(id=data['boardgame']),
                date=datetime.fromisoformat(data['date'])
            )

            # Set players
            play_utils.set_players(play, data['players'])

            if data.get('wants_calendar_event', False):
                # Attempt to create a calendar event
                play_utils.try_create_calendar_event(user, play, data)
            player_scores = play_utils.create_player_scores(play, data['players'], user)
            play_utils.create_rounds_and_scores(play, player_scores, data['players'],
                                                data['rounds'])

            # Duplicate for other users and link
            play_utils.duplicate_game_for_users(play, user, data)

        return Response(plays_serializers.PlaySerializer(play).data, status=status.HTTP_201_CREATED)

    @swagger_auto_schema(method='patch',
                         request_body=plays_serializers.FullPlaySerializer(),
                         responses={status.HTTP_201_CREATED: plays_serializers.PlaySerializer()})
    @action(methods=['patch'], detail=True)
    def update_full_game(self, request, *args, **kwargs):
        user = request.user
        data = request.data
        play = self.get_object()

        try:
            play_utils.update_play_data(play, data, play.user)
        except ValueError as err:
            return Response({"detail": str(err)}, status=500)

            # Update related plays
        for related_play in play.related_plays.all():
            try:
                play_utils.update_play_data(related_play, data, related_play.user)
            except ValueError:
                continue  # Skip problematic updates

        return Response(plays_serializers.PlaySerializer(play).data, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def get_user_most_played_games(self, request, *args, **kwargs):
        from django.db.models import Count

        plays = plays_models.Play.objects.filter(user=request.user)
        data = plays.values('boardgame__name').annotate(count=Count('id')).order_by('-count')[:10]

        return Response(data, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def get_win_rate(self, request, *args, **kwargs):
        main_player = plays_models.Player.objects.filter(account_user=request.user).first()
        if not main_player:
            return Response({"win_rate": 0}, status=status.HTTP_200_OK)

        total = main_player.plays.count()
        wins = main_player.wins.count()

        win_rate = (wins / total) * 100 if total > 0 else 0
        return Response({"win_rate": round(win_rate, 2)}, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def get_plays_per_month(self, request, *args, **kwargs):
        """Devuelve el número de partidas por mes para el jugador autenticado."""

        # Obtener o crear el Player asociado al usuario
        player, _ = Player.objects.get_or_create(
            account_user=request.user,
            defaults={
                "name": request.user.username,
                "created_by": request.user
            }
        )

        # Get all plays for the player in the current year
        current_year = datetime.now().year
        plays = player.plays.filter(date__year=current_year)

        # Group plays by month and count them
        data = (
            plays.annotate(month=TruncMonth('date'))
            .values('month')
            .annotate(count=Count('id'))
            .order_by('month')
        )

        return Response(plays_serializers.PlaysByMonthSerializer(data, many=True).data,
                        status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def get_most_played_with(self, request, *args, **kwargs):
        """Jugadores con los que más juega el usuario autenticado."""

        player = Player.objects.get(account_user=request.user)

        # Obtener todas las partidas donde participó este jugador
        shared_plays = Play.objects.filter(players=player)

        # Filtrar jugadores que han compartido partidas con él (excluyéndose a sí mismo)
        co_players = (
            Player.objects
            .filter(plays__in=shared_plays)
            .exclude(id=player.id)
            .annotate(times_played=Count('plays', filter=Q(plays__in=shared_plays)))
            .order_by('-times_played')
            .distinct()[:5]
        )

        data = [
            {
                "player_name": p.name,
                "times_played": p.times_played
            }
            for p in co_players
        ]

        return Response(data, status=status.HTTP_200_OK)


class PlayerView(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet
):
    queryset = plays_models.Player.objects.all()
    serializer_class = plays_serializers.PlayerSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAuthenticated,)
    # Define the fields to search and order for
    search_fields = ("name",)
    ordering_fields = ("name",)
    filterset_fields = {
        "name": ["exact", "icontains"],
        "created_by": ["exact"],
        "account_user": ["exact", "isnull"],
    }

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve', 'update', 'destroy', 'partial_update']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()


class PlayerScoreView(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet
):
    queryset = plays_models.PlayerScore.objects.all()
    serializer_class = plays_serializers.PlayerScoreSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAdminUser,)
    # Define the fields to search and order for
    search_fields = ("player_name",)
    ordering_fields = ("total_score",)
    ordering = ("-total_score",)

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve', 'update', 'destroy', 'partial_update']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()

    def create(self, request, *args, **kwargs):
        """Method to create a new PlayerScore"""
        response = super().create(request, *args, **kwargs)
        # Update the play winner if the player score is the highest
        player_score = self.get_object()
        play = player_score.play
        if player_score.total_score == play.player_scores.aggregate(max('total_score'))[
            'total_score']:
            play.winner = player_score.player
            play.save()
        return response


class RoundView(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet
):
    queryset = plays_models.Round.objects.all()
    serializer_class = plays_serializers.RoundSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAdminUser,)
    # Define the fields to search and order for
    search_fields = ("play",)
    ordering_fields = ("round_number",)

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve', 'update', 'destroy', 'partial_update']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()


class RoundScoreView(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet
):
    queryset = plays_models.RoundScore.objects.all()
    serializer_class = plays_serializers.RoundScoreSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAdminUser,)
    # Define the fields to search and order for
    search_fields = ("player_score",)
    ordering_fields = ("round__round_number",)

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve', 'update', 'destroy', 'partial_update']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()
