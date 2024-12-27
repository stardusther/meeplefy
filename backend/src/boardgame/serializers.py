from rest_framework import serializers

# App imports
from . import models as boardgame_models

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = boardgame_models.BoardGameCategory
        fields = '__all__'


class BoardGameSerializer(serializers.ModelSerializer):
    categories_data = CategorySerializer(many=True, read_only=True)
    type = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = boardgame_models.BoardGame
        fields = ('id', 'name', 'type', 'image', 'thumbnail', 'average_rating', 'categories',
                  'categories_data', 'tags', 'min_num_players', 'max_num_players',
                  'publication_year', 'min_playing_time', 'max_playing_time')
        read_only_fields = ('id', 'average_rating')

    def get_type(self, type):
        return type.get_type_display()


class HotItemsSerializer(serializers.ModelSerializer):
    type = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = boardgame_models.BoardGame
        fields = ('name', 'type', 'image', 'average_rating', 'min_num_players', 'max_num_players',
                  'min_playing_time', 'max_playing_time')
        read_only_fields = ('name', 'type', 'image', 'average_rating', 'min_num_players',
                            'max_num_players', 'min_playing_time', 'max_playing_time')

    def get_type(self, type):
        return type.get_type_display()