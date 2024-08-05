# Django imports
from django_filters.rest_framework import DjangoFilterBackend
# DRF imports
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import action
from rest_framework import mixins, status, viewsets
# App imports
from user import models as user_models
from user import serializers as user_serializers

# Create your views here.
class UserViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
):
    queryset = user_models.User.objects.all()
    serializer_class = user_serializers.UserSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)