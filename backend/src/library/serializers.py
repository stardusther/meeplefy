from rest_framework import serializers

from boardgame.serializers import BoardGameSerializer
from . import models as library_models

class LibrarySerializer(serializers.ModelSerializer):
    boardgames_data = BoardGameSerializer(source='boardgames', many=True, read_only=True)

    class Meta:
        model = library_models.Library
        fields = (
            'id',
            'title',
            'user',
            'boardgames_data'
        )
        read_only_fields = ('id',)