# Django imports
from django_filters.rest_framework import DjangoFilterBackend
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
        if self.action in ['list', 'retrieve', 'get_games_from_bgg']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()

    @action(methods=['get'], detail=False)
    def get_games_from_bgg(self, request, *args, **kwargs):
        g = bgg.game("Android: Netrunner")
        print('Holaaa', g.name)

        return Response(status=status.HTTP_200_OK)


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
