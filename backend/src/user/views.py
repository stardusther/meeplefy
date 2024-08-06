# Django imports
from django_filters.rest_framework import DjangoFilterBackend
# DRF imports
from rest_framework.viewsets import GenericViewSet
from rest_framework.views import APIView
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import action
from rest_framework import mixins, status, viewsets
from rest_framework.response import Response
# App imports
from user import models as user_models
from user import serializers as user_serializers

# Create your views here.
class UserViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet,
):
    queryset = user_models.User.objects.all()
    serializer_class = user_serializers.UserSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (AllowAny,)
    search_fields = ("email", "first_name", "last_name")
    ordering_fields = ("email", "first_name", "last_name")

    def get_permissions(self):
        if self.action in ["list", 'hello']:
            return [AllowAny()]
        return [IsAuthenticated()]

    @action(detail=False, methods=["get"])
    def hello(self, request):
        return Response({"message": "Hello world!"}, status=status.HTTP_200_OK)