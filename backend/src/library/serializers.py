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
        print("Fetching tags for library:", obj.title)
        for boardgame in obj.boardgames.all():
            if boardgame.boardgame.tags:
                all_tags.extend(boardgame.boardgame.tags)  # assuming tags is a list
        top_tags = [tag for tag, _ in Counter(all_tags).most_common(3)]
        print("Top tags for library:", top_tags)
        return top_tags

    def get_categories(self, obj):
        all_categories = []
        for boardgame in obj.boardgames.all():
            if hasattr(boardgame, 'categories'):
                all_categories.extend(boardgame.categories)  # assuming categories is a list
        top_categories = [cat for cat, _ in Counter(all_categories).most_common(3)]
        return top_categories


class AddGameToLibrarySerializer(serializers.Serializer):
    boardgame_ids = serializers.ListSerializer(child=serializers.IntegerField())