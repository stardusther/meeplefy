# DRF imports
from rest_framework import serializers
# App imports
from user import models as user_models

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = user_models.User
        fields = ('id', 'email', 'first_name', 'last_name', 'is_active', 'is_staff', 'is_superuser',
                  'date_joined', 'last_login')