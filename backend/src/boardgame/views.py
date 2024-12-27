# Django imports
import drf_yasg.utils
from django_filters.rest_framework import DjangoFilterBackend
from drf_yasg.utils import swagger_auto_schema
# DRF imports
from rest_framework import mixins, status
from rest_framework.viewsets import GenericViewSet
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.decorators import action
from rest_framework.response import Response
# App imports
from boardgamegeek import BGGClient
from . import models as boardgame_models
from . import serializers as boardgame_serializers
from . import choices as boardgame_choices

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
    queryset = boardgame_models.BoardGame.objects.all()
    serializer_class = boardgame_serializers.BoardGameSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAdminUser,)
    # Define the fields to search and order for
    search_fields = ("name",)
    ordering_fields = ("name", )

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve', 'sync_games_from_bgg', 'get_most_played_games']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()

    @action(methods=['get'], detail=False)
    def sync_games_from_bgg(self, request, *args, **kwargs):
        hot_items = bgg.hot_items('boardgame')

        for hot_item in hot_items:
            game = bgg.game(game_id=hot_item.id)._data
            print('GAME FROM BGG', game)
            game, created = boardgame_models.BoardGame.objects.update_or_create(
                bgg_id=game["id"],
                defaults={
                    'name': game["name"],
                    'image' : game["image"],
                    'thumbnail' : game["thumbnail"],
                    'average_rating': game["stats"]["average"],
                    'type': boardgame_choices.TYPE_BOARDGAME_KEY,
                    'min_num_players': game["minplayers"],
                    'max_num_players':game["maxplayers"],
                    'min_playing_time': game["minplaytime"],
                    'max_playing_time': game["maxplaytime"],
                }
            )

        return Response(status=status.HTTP_200_OK)

    @swagger_auto_schema(method='get',
                         request_body=drf_yasg.utils.no_body,
                         responses={status.HTTP_200_OK: boardgame_serializers.HotItemsSerializer()}
                         )
    @action(methods=['get'], detail=False)
    def get_most_played_games(self, request, *args, **kwargs):
        try:
            # Get BGG hot items
            hot_items = bgg.hot_items('boardgame')[:10]

            games_details = []
            for hot_item in hot_items:
                # Get the game from the database to get all the info needed
                game = boardgame_models.BoardGame.objects.get(bgg_id=hot_item.id)
                # Append the game
                games_details.append(game)
            return Response(
                boardgame_serializers.HotItemsSerializer(games_details, many=True).data,
                status=status.HTTP_200_OK
            )
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class BoardGameCategoryView(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet,
):
    """Boardgame view set to handle the user endpoints"""
    queryset = boardgame_models.BoardGameCategory.objects.all()
    serializer_class = boardgame_serializers.CategorySerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAdminUser,)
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
