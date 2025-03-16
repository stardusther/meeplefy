import logging
import datetime
from django.utils import timezone
# Django imports
from django_filters.rest_framework import DjangoFilterBackend
from django.utils.translation import gettext as _
# DRF imports
from drf_yasg.utils import swagger_auto_schema, no_body
from rest_framework import mixins, status
from rest_framework.authtoken.serializers import AuthTokenSerializer
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet
from rest_framework.authtoken.models import Token

# App imports
from user import models as user_models
from user import serializers as user_serializers

logger = logging.getLogger(__name__)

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
        elif self.action in ['retrieve', 'update', 'partial_update', 'destroy', 'logout',
                             'current_user']:
            return [IsAuthenticated()]
        # Allow only admin users to:
        elif self.action in ['list']:
            return [IsAdminUser()]
        # Else default to IsAuthenticated
        return super().get_permissions()

    @swagger_auto_schema(method='post',
                         request_body=user_serializers.UserLoginSerializer,
                         responses={status.HTTP_200_OK: user_serializers.UserLoginSerializer}
                         )
    @action(detail=False, methods=['post'])
    def login(self, request):
        """
        Handles user login.

        Parameters:
            email (str): The user's email.
            password (str): The user's password.

        Returns:
            email (str): The user's email.
            token (str): The user's authentication token.
        """
        # Get the user data
        email = request.data.get('email', None)
        password = request.data.get('password', None)

        # If an email and password were provided
        if not email or not password:
            return Response({'error': 'Email and password required'},
                            status=status.HTTP_400_BAD_REQUEST)

        # Get the user
        try:
            user = user_models.User.objects.get(email=email)  # Raises exception if not found
        except Exception as err:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_400_BAD_REQUEST)

        # Check if account is blocked
        if user.locked_until and user.locked_until > timezone.now():
            minutes_left = (user.locked_until - timezone.now()).seconds // 60
            return Response({'error': f'Account locked. Try again in {minutes_left} minutes.'},
                            status=status.HTTP_403_FORBIDDEN)

        try:
            # Check the password
            serializer = AuthTokenSerializer(data={'username': email, 'password': password})
            serializer.is_valid(raise_exception=True)  # Raises exception if not valid
            # Get the user from the validated data
            user = serializer.validated_data['user']

            # Update user data
            user.last_login = timezone.now()
            user.num_failed_logins = 0
            print('user saved?', user)
            # Save user data
            user.save()

            # Generate the token
            token = self.__generate_auth_token(user)

            # Serialize the user data
            serializer = user_serializers.UserLoginSerializer(user)
            data = serializer.data
            data['token'] = token.key

            return Response(data, status=status.HTTP_200_OK)

        except Exception:
            # Do not give information about whether the email or password is incorrect
            user.num_failed_logins += 1
            print('USR', user, 'failed', user.num_failed_logins)

            if user.num_failed_logins >= 5:
                user.locked_until = timezone.now() + datetime.timedelta(minutes=5)  # Bloq 5 minutes

            user.save()
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_400_BAD_REQUEST)


    def __generate_auth_token(self, user):
        """
        Generates a new authentication token for the user.

        Parameters:
            user (User): The user for whom the token will be generated.

        Returns:
            Token: The newly generated authentication token.

        This method deletes any existing token for the user before generating a new one.
        """
        from rest_framework.authtoken.models import Token

        # If the token already exists, delete the old token as a new one will be generated
        try:
            token = Token.objects.get(user=user)
            logger.debug('Deleting existing token')
            token.delete()
        except Token.DoesNotExist:
            logger.debug('Token does not exist')
            pass

        # Create a new token
        return Token.objects.create(user=user)

    @swagger_auto_schema(method='post', request_body=no_body)
    @action(detail=False, methods=['post'])
    def logout(self, request):
        """
        Handles user logout.

        This method deletes the user's authentication token, thus logging them out.

        Returns:
            200: Logout successful.
            400: Bad request.
        """

        try:
            # Get the user
            user = request.user
            # Get the user's token
            token = Token.objects.get(user=user)
            # Delete the token
            token.delete()
        except Exception as err:
            logger.error(f'Error logging out: {err}')
            return Response({'error': _('Something went wrong while logging out')}, status=status.HTTP_400_BAD_REQUEST)
        return Response(_('Logged out successfully'), status=status.HTTP_200_OK)

    @swagger_auto_schema(method='get', responses={status.HTTP_200_OK: user_serializers.UserSerializer})
    @action(detail=False, methods=['get'])
    def current_user(self, request):
        """
        Get the current user.
        """
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)