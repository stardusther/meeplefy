# Django imports
import datetime

from boardgame import models as boardgame_models
from django_filters.rest_framework import DjangoFilterBackend
from drf_yasg.utils import swagger_auto_schema
from plays import models as plays_models
from plays import serializers as plays_serializers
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
    queryset = plays_models.Play.objects.all()
    serializer_class = plays_serializers.PlaySerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAdminUser,)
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
        player = plays_models.Player.objects.filter(user=request.user).first()
        count = 0
        for play in player.plays.all():
            if play.winner == player:
                count += 1
        return Response(count, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def get_best_score(self, request, *args, **kwargs):
        best_score = 0
        best_score_obj = plays_models.PlayerScore.objects.filter(
            player__user=request.user, player__is_main_user=True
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

        player_scores = {}

        # Create players
        for player_data in data['players']:
            player, _ = plays_models.Player.objects.get_or_create(
                name=player_data['name'],
                user=user
            )
            score = plays_models.PlayerScore.objects.create(play=play, player=player)
            player_scores[player_data['name']] = score

        # Create rounds and their scores
        for i in range(data['rounds']):
            round_obj = plays_models.Round.objects.create(play=play, round_number=i + 1)
            for player_data in data['players']:
                plays_models.RoundScore.objects.create(
                    round=round_obj,
                    player_score=player_scores[player_data['name']],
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
        play_id = self.get_object()

        if not play_id:
            return Response({'error': 'Missing play ID'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            play = plays_models.Play.objects.get(id=play_id, user=user)
        except plays_models.Play.DoesNotExist:
            return Response({'error': 'Play not found'}, status=status.HTTP_404_NOT_FOUND)

        # Update basic data
        if 'boardgame' in data:
            play.boardgame = boardgame_models.UserBoardgame.objects.get(id=data['boardgame'])
        if 'date' in data:
            play.date = datetime.datetime.fromisoformat(data['date'])
        play.save()

        # Get player and round data
        players_data = data.get('players', None)
        rounds_count = data.get('rounds', None)

        if players_data and rounds_count:
            player_scores = {}

            # Create players
            for player_data in players_data:
                player, _ = plays_models.Player.objects.get_or_create(
                    name=player_data['name'],
                    user=user
                )

                score, _ = plays_models.PlayerScore.objects.get_or_create(
                    play=play,
                    player=player
                )
                player_scores[player_data['name']] = score

            # Iterate over the rounds
            for i in range(rounds_count):
                # Get the round object
                round_obj, _ = plays_models.Round.objects.get_or_create(
                    play=play,
                    round_number=i + 1  # i starts at 0
                )

                for player_data in players_data:
                    ps = player_scores[player_data['name']]
                    score_value = player_data['scores'][i]

                    # Get a round score for each player within this round
                    round_score, _ = plays_models.RoundScore.objects.get_or_create(
                        round=round_obj,
                        player_score=ps
                    )

                    if round_score.score != score_value:
                        round_score.score = score_value
                        round_score.save()

        return Response(plays_serializers.PlaySerializer(play).data, status=status.HTTP_200_OK)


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
    permission_classes = (IsAdminUser,)
    # Define the fields to search and order for
    search_fields = ("name",)
    ordering_fields = ("name",)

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