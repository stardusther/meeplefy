#Django imports
from django.contrib.auth.hashers import make_password
# DRF imports
from rest_framework import serializers
# App imports
from user import models as user_models


class UserSerializer(serializers.ModelSerializer):
    """Class to serialize the user model"""

    def validate_password(self, password):
        """Method to encrypt the password before storing it in the database"""
        return make_password(password)

    class Meta:
        model = user_models.User
        fields = ('id', 'email', 'password', 'first_name', 'last_name', 'is_active', 'is_staff',
                  'is_superuser', 'date_joined', 'last_login')
        read_only_fields = ('id', 'date_joined', 'last_login')
        # The password field is write only, so it is not shown in the response
        extra_kwargs = {'password': {'write_only': True}, }