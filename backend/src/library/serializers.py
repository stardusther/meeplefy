from rest_framework import serializers

from boardgame.serializers import BoardGameSerializer
from library import models as library_models

class LibrarySerializer(serializers.ModelSerializer):
    boardgames_data = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = library_models.Library
        fields = (
            'id',
            'title',
            'user',
            'boardgames_data'
        )
        read_only_fields = ('id',)

    def get_boardgames_data(self, instance):
        boardgames = library_models.LibraryBoardGame.objects.filter(library=instance)
        return LibraryBoardGameSerializer(boardgames, many=True).data

class LibraryBoardGameSerializer(serializers.ModelSerializer):
    boardgame_data = BoardGameSerializer(read_only=True, source='boardgame')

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