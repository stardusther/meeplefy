from rest_framework import serializers
from collections import Counter

from boardgame.serializers import UserBoardgameSerializer
from . import models as library_models


class LibrarySerializer(serializers.ModelSerializer):
    boardgames_data = UserBoardgameSerializer(source='boardgames', many=True, read_only=True)
    tags = serializers.SerializerMethodField()
    categories = serializers.SerializerMethodField()

    class Meta:
        model = library_models.Library
        fields = (
            'id',
            'title',
            'user',
            'boardgames_data',
            'tags',
            'categories',
        )
        read_only_fields = ('id',)

    def get_tags(self, obj):
        all_tags = []
        for user_bg in obj.boardgames.all():
            boardgame = user_bg.boardgame
            if boardgame and hasattr(boardgame, 'tags'):
                # Si es una ManyToMany, obtenemos los nombres
                all_tags.extend(tag.name for tag in boardgame.tags.all())
        top_tags = [tag for tag, _ in Counter(all_tags).most_common(3)]
        return top_tags

    def get_categories(self, obj):
        all_categories = []
        for user_bg in obj.boardgames.all():
            boardgame = user_bg.boardgame
            if boardgame and hasattr(boardgame, 'categories'):
                all_categories.extend(cat.name for cat in boardgame.categories.all())
        top_categories = [cat for cat, _ in Counter(all_categories).most_common(3)]
        return top_categories


class AddGameToLibrarySerializer(serializers.Serializer):
    boardgame_ids = serializers.ListSerializer(child=serializers.IntegerField())