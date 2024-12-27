from rest_framework import serializers

from boardgame.serializers import BoardGameSerializer
from library import models as library_models

class LibrarySerializer(serializers.ModelSerializer):
    boardgames_data = BoardGameSerializer(many=True, read_only=True, source='boardgames')
    class Meta:
        model = library_models.Library
        fields = ('id', 'name', 'user', 'boardgames', 'boardgames_data')
        read_only_fields = ('id',)