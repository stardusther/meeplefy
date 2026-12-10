# Django imports
from boardgame import models as boardgame_models
from boardgamegeek import BGGClient
from django.conf import settings
from django_filters.rest_framework import DjangoFilterBackend
from drf_yasg.utils import swagger_auto_schema
from library import choices as library_choices
from library import models as library_models
from library import serializers as library_serializers
from library.filters import LibraryFilter
# DRF imports
from rest_framework import mixins, status
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet

bgg = BGGClient(access_token=settings.BGG_ACCESS_TOKEN or None)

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
    permission_classes = (IsAuthenticated,)
    # Define the fields to search and order for
    search_fields = ("title",)
    ordering_fields = ("title", )
    filterset_class = LibraryFilter

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve', 'sync_bgg_library', 'create', 'update',
                           'partial_update', 'destroy', 'add_boardgames']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.title in ['Juegos en mi colección', 'Juegos que me gustan']:
            return Response(
                {'detail': 'No se puede eliminar esta biblioteca especial.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().destroy(request, *args, **kwargs)

    @swagger_auto_schema(method='post', request_body=library_serializers.AddGameToLibrarySerializer)
    @action(detail=True, methods=['post'])
    def add_boardgames(self, request, pk=None):
        library = self.get_object()
        user = request.user
        boardgame_ids = request.data.get('boardgame_ids', [])

        if isinstance(boardgame_ids, str) or isinstance(boardgame_ids, int):
            boardgame_ids = [int(boardgame_ids)]

        created_user_boardgames = []
        for boardgame_id in boardgame_ids:
            user_boardgame, created = boardgame_models.UserBoardgame.objects.get_or_create(
                user=user,
                boardgame_id=boardgame_id,
                defaults={'status': None}
            )
            created_user_boardgames.append(user_boardgame)

        library.boardgames.add(*created_user_boardgames)
        return Response(status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def sync_bgg_library(self, request, *args, **kwargs):
        from boardgame import choices as boardgame_choices

        username = request.user.bgg_username
        collection = bgg.collection(username, own=True)
        owned_games = []
        if collection:
            for game in collection:

                game, created = boardgame_models.Boardgame.objects.update_or_create(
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
