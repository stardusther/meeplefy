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

from plays import models as plays_models
from plays import serializers as plays_serializers

from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser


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
    search_fields = ("name",)
    ordering_fields = ("name",)

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow only authenticated users to:
        if self.action in ['list', 'retrieve', 'update', 'destroy', 'partial_update']:
            return [IsAuthenticated()]
        # Else default to IsAdminUser
        return super().get_permissions()

    @action(methods=['get'], detail=False)
    def get_latest_games(self, request, *args, **kwargs):
        return Response([],status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def get_games_played(self, request, *args, **kwargs):
        return Response(23, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def get_games_won(self, request, *args, **kwargs):
        return Response(13, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False)
    def get_best_score(self, request, *args, **kwargs):
        return Response(56, status=status.HTTP_200_OK)


class PlayerView(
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