# Django imports
import datetime

from boardgame import models as boardgame_models
from django_filters.rest_framework import DjangoFilterBackend
from drf_yasg.utils import swagger_auto_schema
from google_calendar_api.utils import create_calendar_event, GoogleAuthError
from plays import models as plays_models
from plays import serializers as plays_serializers
# DRF imports
from rest_framework import mixins, status
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet
from django.db import transaction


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
    filterset_fields = ("user",)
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
                date=datetime.datetime.fromisoformat(data['date'])
            )

            self._try_create_calendar_event(user, play, data)
            player_scores = self._create_player_scores(user, play, data['players'])
            self._create_rounds_and_scores(play, player_scores, data['players'], data['rounds'])

        return Response(plays_serializers.PlaySerializer(play).data, status=status.HTTP_201_CREATED)

    @swagger_auto_schema(method='patch',
                         request_body=plays_serializers.FullPlaySerializer(),
                         responses={status.HTTP_201_CREATED: plays_serializers.PlaySerializer()})
    @action(methods=['patch'], detail=True)
    def update_full_game(self, request, *args, **kwargs):
        user = request.user
        data = request.data
        play = self.get_object()

        with transaction.atomic():
            play.boardgame = boardgame_models.Boardgame.objects.get(id=data['boardgame'])
            play.date = datetime.datetime.fromisoformat(data['date'])
            play.save()

            # Eliminar datos previos
            plays_models.RoundScore.objects.filter(round__play=play).delete()
            plays_models.Round.objects.filter(play=play).delete()
            plays_models.PlayerScore.objects.filter(play=play).delete()

            try:
                player_scores = self._create_player_scores(user, play, data['players'])
            except ValueError as err:
                return Response({"detail": str(err)}, status=500)
            self._create_rounds_and_scores(play, player_scores, data['players'], data['rounds'])

        return Response(plays_serializers.PlaySerializer(play).data, status=status.HTTP_200_OK)

    def _try_create_calendar_event(self, user, play, data):
        try:
            usernames = []
            for p in data['players']:
                try:
                    player = plays_models.Player.objects.get(id=p['player'])
                    if player.account_user:
                        usernames.append(player.account_user.email)
                    else:
                        usernames.append(player.name)
                except Exception:
                    usernames.append("Desconocido")

            event_id = create_calendar_event(
                user=user,
                title=f"Partida de {play.boardgame.name}",
                description=f"Jugadores: {', '.join(usernames)}",
                start=play.date.isoformat(),
                end=(play.date + datetime.timedelta(hours=2)).isoformat(),
                play_id=play.id
            )
            play.google_event_id = event_id
            play.save()
        except GoogleAuthError:
            print("Usuario sin calendario vinculado.")
        except Exception as e:
            print("Error creando evento:", e)

    def _create_player_scores(self, user, play, players_data):
        player_scores = {}
        for player_data in players_data:
            try:
                player_id = player_data.get('player')
                print('PLAYER ID', player_id)
                player = plays_models.Player.objects.get(id=player_id)
                if player.created_by != user and player.account_user != user:
                    raise plays_models.Player.DoesNotExist
            except Exception as err:
                raise ValueError(f"Error creating player scores: {str(err)}")

            score = plays_models.PlayerScore.objects.create(play=play, player=player)
            player_scores[player.id] = score
        return player_scores

    def _create_rounds_and_scores(self, play, player_scores, players_data, rounds):
        for i in range(rounds):
            round_obj = plays_models.Round.objects.create(play=play, round_number=i + 1)

            for player_data in players_data:
                player_id = player_data.get('player')
                scores = player_data.get('scores', [])

                # Score 0 por defecto si no está definido o es None
                score_value = scores[i] if i < len(scores) and scores[i] is not None else 0

                plays_models.RoundScore.objects.create(
                    round=round_obj,
                    player_score=player_scores[player_id],
                    score=score_value
                )

    @action(methods=['get'], detail=False)
    def get_most_played_games(self, request, *args, **kwargs):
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
        """Method to get the number of plays per month for the authenticated user"""
        from django.db.models import Count
        from django.db.models.functions import TruncMonth
        from plays.models import Player
        try:
            player = request.user.player_account.id
        except AttributeError:
            player = Player.objects.create(
                name=request.user.username,
                created_by=request.user,
                account_user=request.user
            )

        plays = plays_models.Play.objects.filter(players=player)
        data = plays.annotate(month=TruncMonth('date')).values('month').annotate(
            count=Count('id')).order_by('month')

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
