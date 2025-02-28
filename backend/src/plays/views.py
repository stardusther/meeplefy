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