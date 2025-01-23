# Django imports
from django_filters.rest_framework import DjangoFilterBackend
# DRF imports
from rest_framework import mixins, status
from rest_framework.viewsets import GenericViewSet
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.decorators import action
from rest_framework.response import Response

from boardgamegeek import BGGClient
from boardgame import models as boardgame_models
from library import models as library_models
from library import serializers as library_serializers
from library import choices as library_choices

bgg = BGGClient()

class LibraryView(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet,
):
    """Boardgame view set to handle the user endpoints"""
    queryset = library_models.Library.objects.all()
    serializer_class = library_serializers.LibrarySerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAdminUser,)
    # Define the fields to search and order for
    search_fields = ("user__name", "title",)
    ordering_fields = ("title", )
    filterset_fields = ['user', ]

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve', 'sync_bgg_library', 'create', 'update',
                           'partial_update', 'destroy']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()

    @action(methods=['get'], detail=False)
    def sync_bgg_library(self, request, *args, **kwargs):
        from boardgame import choices as boardgame_choices

        username = request.user.bgg_username
        collection = bgg.collection(username, own=True)
        owned_games = []
        if collection:
            for game in collection:

                game, created = boardgame_models.BoardGame.objects.update_or_create(
                    bgg_id=game.id,
                    defaults={
                        'name': game.name,
                        'image': game.image,
                        'thumbnail': game.thumbnail,
                        'average_rating': game.stats["average"],
                        'type': boardgame_choices.TYPE_BOARDGAME_KEY,
                        'min_num_players': game.minplayers,
                        'max_num_players': game.maxplayers,
                        'min_playing_time': game.minplaytime,
                        'max_playing_time': game.maxplaytime,
                        'publication_year': game.yearpublished
                    }
                )
                owned_games.append(game)
            library, created = library_models.Library.objects.get_or_create(
                title='Owned Games',
                user = request.user,
            )
            if owned_games:
                for game in owned_games:
                    library_game, created = library_models.LibraryBoardGame.objects.get_or_create(
                        library=library,
                        boardgame=game,
                        defaults={
                            'status': library_choices.STATUS_OWNED_KEY
                        }
                    )
        else:
            print(f"El usuario {username} no tiene juegos registrados en su colección.")
        return Response(status=status.HTTP_200_OK)


class LibraryBoardgameView(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet,
):
    """Boardgame view set to handle the user endpoints"""
    queryset = library_models.LibraryBoardGame.objects.all()
    serializer_class = library_serializers.LibraryBoardGameSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAdminUser,)
    # Define the fields to search and order for
    search_fields = ("boardgame__name", "library__title",)
    ordering_fields = ("library__title", "boardgame__name",)
    filterset_fields = ['boardgame', 'library']

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        print(self.action)
        if self.action in ['list', 'retrieve', 'sync_bgg_library', 'create', 'update',
                           'partial_update', 'destroy']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()
