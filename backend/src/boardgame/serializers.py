from rest_framework import serializers

# App imports
from . import models as boardgame_models


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = boardgame_models.BoardgameCategory
        fields = '__all__'

class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = boardgame_models.BoardgameTag
        fields = '__all__'


class SimpleBoardgameSerializer(serializers.ModelSerializer):
    class Meta:
        model = boardgame_models.Boardgame
        fields = ('id', 'name', 'image', 'thumbnail')
        read_only_fields = ('id', 'name', 'image', 'thumbnail')


class BoardGameSerializer(serializers.ModelSerializer):
    categories_data = CategorySerializer(many=True, read_only=True)
    type = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = boardgame_models.Boardgame
        fields = ('id', 'name', 'type', 'image', 'thumbnail', 'average_rating', 'categories',
                  'categories_data', 'tags', 'min_num_players', 'max_num_players',
                  'publication_year', 'min_playing_time', 'max_playing_time')
        read_only_fields = ('id', 'average_rating')

    def get_type(self, type):
        return type.get_type_display()


class UserBoardgameSerializer(serializers.ModelSerializer):
    boardgame_data = BoardGameSerializer(source='boardgame', read_only=True)

    class Meta:
        model = boardgame_models.UserBoardgame
        fields = ('id', 'status', 'boardgame', 'boardgame_data', 'user', 'liked')
        read_only_fields = ('id', 'boardgame_data')


class HotItemsSerializer(serializers.ModelSerializer):
    type = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = boardgame_models.Boardgame
        fields = ('id', 'name', 'type', 'image', 'average_rating', 'min_num_players', 'max_num_players',
                  'min_playing_time', 'max_playing_time')
        read_only_fields = ('id', 'name', 'type', 'image', 'average_rating', 'min_num_players',
                            'max_num_players', 'min_playing_time', 'max_playing_time')

    def get_type(self, type):
        return type.get_type_display()


class BoardgamePriceSerializer(serializers.ModelSerializer):
    boardgame = serializers.PrimaryKeyRelatedField(required=False, read_only=True)

    class Meta:
        model = boardgame_models.BoardgamePrice
        fields = '__all__'
