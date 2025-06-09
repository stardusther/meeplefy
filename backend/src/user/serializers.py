#Django imports
from django.contrib.auth.hashers import make_password
from django.contrib.auth.password_validation import validate_password as django_validate_password
from django.utils.translation import gettext as _
# DRF imports
from rest_framework import serializers
from rest_framework.exceptions import ValidationError
# App imports
from . import models as user_models
from boardgame import serializers as boardgame_serializers


class MinimalUserSerializer(serializers.ModelSerializer):

    class Meta:
        model = user_models.User
        fields = ['id', 'email', 'picture', 'player_account']


class UserSerializer(serializers.ModelSerializer):
    """Class to serialize the user model.
    The password field is write only, so it is not shown in the response."""
    password = serializers.CharField(write_only=True)
    picture = serializers.ImageField(required=False, allow_null=True)
    boardgames_data = boardgame_serializers.UserBoardgameSerializer(read_only=True, many=True,
                                                                    source='boardgames')

    def validate_password(self, password):
        """
        Validate the strength of the password using Django's built-in validators,
        and hash it before saving.
        """
        try:
            # Valida fuerza de la contraseña
            django_validate_password(password, user=self.instance)
        except ValidationError as e:
            # Convierte errores de Django en errores de DRF
            raise ValidationError(e.messages)

        # Si pasa validación, la hasheamos
        return make_password(password)

    def validate_picture(self, picture):
        """Method to validate the picture field. If the picture is not provided, it is set to None"""
        if picture is None or picture == '' and self.instance.picture:
            self.instance.picture.delete(save=False) # Delete the old picture
            picture = None # Set the picture to None
        return picture

    def validate_bgg_username(self, bgg_username):
        if user_models.User.objects.filter(bgg_username=bgg_username).exclude(pk=self.instance.id).exists():
            raise ValidationError(_("This BGG username is already in use"))
        return bgg_username

    def validate_username(self, username):
        if self.instance:
            if user_models.User.objects.filter(username=username).exclude(
                    id=self.instance.id).exists():
                raise ValidationError(_("This username is already in use"))
        elif user_models.User.objects.filter(username=username).exists():
            raise ValidationError(_("This username is already in use"))
        return username

    class Meta:
        model = user_models.User
        fields = ('id', 'email', 'username', 'password', 'first_name', 'last_name', 'is_active',
                  'is_staff', 'is_superuser', 'date_joined', 'last_login', 'picture', 'bgg_username',
                  'boardgames_data', 'player_account')
        read_only_fields = ('id', 'date_joined', 'last_login', 'player_account')


class UserLoginSerializer(serializers.ModelSerializer):
    """Class to serialize the user login. Only requires the email and password.
    The email is the username."""
    password = serializers.CharField(write_only=True, required=True)
    email = serializers.EmailField(required=True)

    token = serializers.SerializerMethodField("get_auth_token")

    def get_auth_token(self, usr):
        """
        Method to get the user's authentication token.

        Args:
            obj (accounts_models.User): The user
        Returns:
            Token: The token of the user if it was found, otherwise returns None
        """
        from rest_framework.authtoken.models import Token
        try:
            token = Token.objects.get(user=usr).key
        except Token.DoesNotExist:
            token = None
        return token
    class Meta:
        model = user_models.User
        fields = ('email', 'password', 'token')
        read_only_fields = ('token',)
