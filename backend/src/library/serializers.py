from rest_framework import serializers

from boardgame.serializers import BoardGameSerializer
from library import models as library_models

class LibrarySerializer(serializers.ModelSerializer):
    class Meta:
        model = library_models.Library
        fields = (
            'id',
            'title',
            'user'
        )
        read_only_fields = ('id',)

class LibraryBoardGameSerializer(serializers.ModelSerializer):
    boardgame_data = BoardGameSerializer(read_only=True)

    class Meta:
        model = library_models.LibraryBoardGame
        fields = (
            'id',
            'library',
            'boardgame',
            'boardgame_data',
            'created',
            'status',
            'notes',
        )
        read_only_fields = ['created']