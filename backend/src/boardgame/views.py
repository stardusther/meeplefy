# Django imports
import datetime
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
from .filters import UserBoardgameFilter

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
    permission_classes = (IsAdminUser,)
    # Define the fields to search and order for
    search_fields = ("name",)
    ordering_fields = ("name", )

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve', 'sync_games_from_bgg', 'get_most_played_games',
                           'get_user_recommended_games', 'get_newly_added_games']:
            return [IsAuthenticated()]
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
        BGGService().update_boardgame_database(async_task=False)

        return Response({"detail": "La actualización ha comenzado en segundo plano."},
                        status=status.HTTP_200_OK)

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
                serialized_data = boardgame_serializers.HotItemsSerializer(page, many=True).data
                return self.get_paginated_response(serialized_data)

            serialized_data = boardgame_serializers.HotItemsSerializer(games,
                                                                       many=True).data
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
            serializer = boardgame_serializers.HotItemsSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        # If there is no pagination, return all results
        serializer = boardgame_serializers.HotItemsSerializer(games, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def get_user_recommended_games(self, request, *args, **kwargs):
        print('Work in progress')
        return Response(
                # boardgame_serializers.HotItemsSerializer(games, many=True).data,
                status=status.HTTP_200_OK
            )

    @action(detail=False, methods=['get'])
    def get_status_choices(self, request, *args, **kwargs):
        choices = [{"key": key, "value": value} for key, value in boardgame_choices.BOARDGAME_STATUS_CHOICES]
        return Response(choices)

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