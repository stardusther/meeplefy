from rest_framework import serializers

# App imports
from . import models as boardgame_models

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = boardgame_models.BoardGameCategory
        fields = '__all__'

class BoardGameSerializer(serializers.ModelSerializer):
    categories_data = CategorySerializer(many=True, read_only=True)
    class Meta:
        model = boardgame_models.BoardGame
        fields = ('id', 'name', 'type', 'stars', 'categories', 'categories_data', 'tags')
        read_only_fields = ('id', 'stars')


class HotItemsSerializer(serializers.Serializer):
    name = serializers.CharField()
    type = serializers.CharField()
    thumbnail = serializers.URLField()
    image = serializers.URLField()
