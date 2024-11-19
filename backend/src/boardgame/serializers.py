from rest_framework import serializers

# App imports
from . import models as boardgame_models

class BoardGameSerializer(serializers.ModelSerializer):
    class Meta:
        model = boardgame_models.BoardGame
        fields = ('id', 'name', 'type', 'stars', 'categories', 'tags')
        read_only_fields = ('id', 'stars')