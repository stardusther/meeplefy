# Django imports
from django_filters.rest_framework import DjangoFilterBackend
# DRF imports
from rest_framework.viewsets import GenericViewSet
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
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
    """User view set to handle the user endpoints"""
    queryset = user_models.User.objects.all()
    serializer_class = user_serializers.UserSerializer
    filter_backends = (SearchFilter, OrderingFilter, DjangoFilterBackend)
    permission_classes = (IsAuthenticated,)
    # Define the fields to search and order for
    search_fields = ("email", "first_name", "last_name")
    ordering_fields = ("email", "first_name", "last_name")

    def get_permissions(self):
        """Method to get the permissions for the view set actions (endpoints)"""
        # Allow non-authenticated users to create a user and login
        if self.action in ['create', 'login']:
            return [AllowAny()]
        # Allow only authenticated users to:
        elif self.action in ['retrieve', 'update', 'partial_update', 'destroy', 'logout']:
            return [AllowAny()]
        # Allow only admin users to:
        elif self.action in ['list']:
            return [AllowAny()]
        # Else default to IsAuthenticated
        return super().get_permissions()

    @action(detail=False, methods=["get"])
    def hello(self, request):
        return Response({"message": "Hello world!"}, status=status.HTTP_200_OK)