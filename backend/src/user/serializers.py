#Django imports
from django.contrib.auth.hashers import make_password
# DRF imports
from rest_framework import serializers
# App imports
from user import models as user_models


class UserSerializer(serializers.ModelSerializer):
    """Class to serialize the user model.
    The password field is write only, so it is not shown in the response."""
    password = serializers.CharField(write_only=True)
    picture = serializers.ImageField(required=False, allow_null=True)

    def validate_password(self, password):
        """Method to encrypt the password before storing it in the database"""
        return make_password(password)

    def validate_picture(self, picture):
        """Method to validate the picture field. If the picture is not provided, it is set to None"""
        if picture is None or picture is '' and self.instance.picture:
            self.instance.picture.delete(save=False) # Delete the old picture
            picture = None # Set the picture to None
        return picture

    class Meta:
        model = user_models.User
        fields = ('id', 'email', 'username', 'password', 'first_name', 'last_name', 'is_active',
                  'is_staff', 'is_superuser', 'date_joined', 'last_login', 'picture')
        read_only_fields = ('id', 'date_joined', 'last_login')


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
