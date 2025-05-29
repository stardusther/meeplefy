# Django imports
import datetime

from boardgame import models as boardgame_models
from django_filters.rest_framework import DjangoFilterBackend
from drf_yasg.utils import swagger_auto_schema, no_body
from plays import models as plays_models
from plays import serializers as plays_serializers
# DRF imports
from rest_framework import mixins, status
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet
from google_calendar_api.utils import create_calendar_event, GoogleAuthError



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

        play = plays_models.Play.objects.create(
            user=user,
            boardgame=boardgame_models.Boardgame.objects.get(id=data['boardgame']),
            date=datetime.datetime.fromisoformat(data['date'])
        )

        try:
            event_id = create_calendar_event(
                user=user,
                title=f"Partida de {play.boardgame.name}",
                description=f"Jugadores: {', '.join([p['username'] for p in data['players']])}",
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

        player_scores = {}

        for player_data in data['players']:
            try:
                player = plays_models.Player.objects.get(id=player_data['player'], created_by=user)
            except plays_models.Player.DoesNotExist:
                return Response(
                    {"detail": f"Jugador con ID {player_data['player']} no encontrado."},
                    status=status.HTTP_400_BAD_REQUEST)

            score = plays_models.PlayerScore.objects.create(play=play, player=player)
            player_scores[player.id] = score

        # Create rounds and punctuations
        for i in range(data['rounds']):
            round_obj = plays_models.Round.objects.create(play=play, round_number=i + 1)
            for player_data in data['players']:
                plays_models.RoundScore.objects.create(
                    round=round_obj,
                    player_score=player_scores[player_data['player']],
                    score=player_data['scores'][i]
                )

        return Response(plays_serializers.PlaySerializer(play).data, status=status.HTTP_201_CREATED)

    @swagger_auto_schema(method='patch',
                         request_body=plays_serializers.FullPlaySerializer(),
                         responses={status.HTTP_200_OK: plays_serializers.PlaySerializer()})
    @action(methods=['patch'], detail=True)
    def update_full_game(self, request, *args, **kwargs):
        user = request.user
        data = request.data

        try:
            play = plays_models.Play.objects.get(id=kwargs['pk'], user=user)
        except plays_models.Play.DoesNotExist:
            return Response({"detail": "Partida no encontrada."}, status=status.HTTP_404_NOT_FOUND)

        # Actualizar datos básicos
        play.boardgame = boardgame_models.Boardgame.objects.get(id=data['boardgame'])
        play.date = datetime.datetime.fromisoformat(data['date'])
        play.save()

        # Eliminar puntuaciones y rondas anteriores
        plays_models.RoundScore.objects.filter(round__play=play).delete()
        plays_models.Round.objects.filter(play=play).delete()
        plays_models.PlayerScore.objects.filter(play=play).delete()

        # Crear nuevas PlayerScore
        player_scores = {}
        for player_data in data['players']:
            try:
                player = plays_models.Player.objects.get(id=player_data['player'], user=user)
            except plays_models.Player.DoesNotExist:
                return Response(
                    {"detail": f"Jugador con ID {player_data['player']} no encontrado."},
                    status=status.HTTP_400_BAD_REQUEST)

            score = plays_models.PlayerScore.objects.create(play=play, player=player)
            player_scores[player.id] = score

        # Crear nuevas rondas y puntuaciones
        for i in range(data['rounds']):
            round_obj = plays_models.Round.objects.create(play=play, round_number=i + 1)
            for player_data in data['players']:
                plays_models.RoundScore.objects.create(
                    round=round_obj,
                    player_score=player_scores[player_data['player']],
                    score=player_data['scores'][i]
                )

        return Response(plays_serializers.PlaySerializer(play).data, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def most_played_games(self, request, *args, **kwargs):
        from django.db.models import Count

        plays = plays_models.Play.objects.filter(user=request.user)
        data = plays.values('boardgame__name').annotate(count=Count('id')).order_by('-count')[:10]

        return Response(data, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def win_rate(self, request, *args, **kwargs):
        main_player = plays_models.Player.objects.filter(account_user=request.user).first()
        if not main_player:
            return Response({"win_rate": 0}, status=status.HTTP_200_OK)

        total = main_player.plays.count()
        wins = main_player.wins.count()

        win_rate = (wins / total) * 100 if total > 0 else 0
        return Response({"win_rate": round(win_rate, 2)}, status=status.HTTP_200_OK)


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
    filterset_fields = ("name", "account_user", "created_by")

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
        if player_score.total_score == play.player_scores.aggregate(max('total_score'))['total_score']:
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