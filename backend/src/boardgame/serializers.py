from rest_framework import serializers

# App imports
from . import models as boardgame_models
from .choices import STATUS_OWNED_KEY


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
    liked = serializers.SerializerMethodField(read_only=True)
    status = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = boardgame_models.Boardgame
        fields = (
        'id', 'bgg_id', 'name', 'type', 'image', 'thumbnail', 'average_rating', 'categories',
                  'categories_data', 'tags', 'min_num_players', 'max_num_players',
                  'publication_year', 'min_playing_time', 'max_playing_time', 'liked',
                  'status')
        read_only_fields = ('id', 'average_rating')

    def get_type(self, type):
        return type.get_type_display()

    def get_liked(self, obj):
        """
        Check if the user has liked the boardgame
        """
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            user = request.user
            if user.is_authenticated:
                return boardgame_models.UserBoardgame.objects.filter(user=user, boardgame=obj, liked=True).exists()
        return False

    def get_status(self, obj):
        """
        Check if the user owns the boardgame
        """
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            user = request.user
            if user.is_authenticated:
                boardgame = boardgame_models.UserBoardgame.objects.filter(user=user, boardgame=obj).first()
                return boardgame.status if boardgame else None
        return None



class UserBoardgameSerializer(serializers.ModelSerializer):
    boardgame_data = BoardGameSerializer(source='boardgame', read_only=True)

    class Meta:
        model = boardgame_models.UserBoardgame
        fields = ('id', 'status', 'boardgame', 'boardgame_data', 'user', 'liked')
        read_only_fields = ('id', 'boardgame_data')


class HotItemsSerializer(serializers.ModelSerializer):
    type = serializers.SerializerMethodField(read_only=True)
    liked = serializers.SerializerMethodField(read_only=True)
    status = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = boardgame_models.Boardgame
        fields = ('id', 'name', 'type', 'image', 'average_rating', 'min_num_players', 'max_num_players',
                  'min_playing_time', 'max_playing_time', 'liked', 'status')
        read_only_fields = ('id', 'name', 'type', 'image', 'average_rating', 'min_num_players',
                            'max_num_players', 'min_playing_time', 'max_playing_time', 'liked',
                            'status')

    def get_type(self, type):
        return type.get_type_display()

    def get_liked(self, obj):
        """
        Check if the user has liked the boardgame
        """
        print('OBJECT', obj)
        request = self.context.get('request')
        print('Request', request)
        print('Context', self)
        if request and hasattr(request, 'user'):
            user = request.user
            if user.is_authenticated:
                print('is the game liked?', obj,
                      boardgame_models.UserBoardgame.objects.filter(user=user, boardgame=obj,
                                                                    liked=True).exists())
                return boardgame_models.UserBoardgame.objects.filter(user=user, boardgame=obj,
                                                                     liked=True).exists()
        return False

    def get_status(self, obj):
        """
        Check if the user owns the boardgame
        """
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            user = request.user
            if user.is_authenticated:
                boardgame = boardgame_models.UserBoardgame.objects.filter(user=user,
                                                                          boardgame=obj).first()
                return boardgame.status if boardgame else None
        return None


class BoardgamePriceSerializer(serializers.ModelSerializer):
    boardgame = serializers.PrimaryKeyRelatedField(required=False, read_only=True)

    class Meta:
        model = boardgame_models.BoardgamePrice
        fields = '__all__'
