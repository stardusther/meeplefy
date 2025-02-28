from rest_framework import serializers

from boardgame.serializers import UserBoardgameSerializer
from . import models as library_models

class LibrarySerializer(serializers.ModelSerializer):
    boardgames_data = UserBoardgameSerializer(source='boardgames', many=True, read_only=True)

    class Meta:
        model = library_models.Library
        fields = (
            'id',
            'title',
            'user',
            'boardgames_data'
        )
        read_only_fields = ('id',)


class AddGameToLibrarySerializer(serializers.Serializer):
    boardgame_ids = serializers.ListSerializer(child=serializers.IntegerField())