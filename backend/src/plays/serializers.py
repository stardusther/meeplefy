from babel.dates import format_datetime

from boardgame import serializers as boardgame_serializers
from plays import models as plays_models
from rest_framework import serializers

from user.serializers import MinimalUserSerializer


class RoundScoreSerializer(serializers.ModelSerializer):
    class Meta:
        model = plays_models.RoundScore
        fields = ['id', 'round', 'player_score', 'score']


class RoundSerializer(serializers.ModelSerializer):
    round_scores = RoundScoreSerializer(many=True, read_only=True)  # Incluir puntuaciones anidadas

    class Meta:
        model = plays_models.Round
        fields = ['id', 'play', 'round_number', 'round_scores']

    def update(self, instance, validated_data):
        instance = super().update(instance, validated_data)
        instance.player_score.update_total_score()
        return instance


class PlayerSerializer(serializers.ModelSerializer):
    account_user_data = MinimalUserSerializer(source='account_user', read_only=True)

    class Meta:
        model = plays_models.Player
        fields = ['id', 'name', 'account_user', 'account_user_data', 'created_by', 'is_main_user']


class PlayerScoreSerializer(serializers.ModelSerializer):
    player_data = PlayerSerializer(read_only=True, source='player')
    class Meta:
        model = plays_models.PlayerScore
        fields = ['id', 'player', 'player_data', 'total_score']


class PlaySerializer(serializers.ModelSerializer):
    player_scores = PlayerScoreSerializer(many=True, read_only=True)
    rounds = RoundSerializer(many=True, read_only=True)
    boardgame_data = boardgame_serializers.SimpleBoardgameSerializer(read_only=True,
                                                                     source='boardgame')
    winner = PlayerSerializer(read_only=True)
    podium = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = plays_models.Play
        fields = [
            'id', 'user', 'boardgame', 'date',
            'number_of_players', 'number_of_rounds',
            'player_scores', 'rounds', 'boardgame_data',
            'winner', 'podium', 'players'
        ]


    def get_podium(self, instance):
        scores = instance.player_scores.order_by('-total_score')[:3]
        podium = []
        for score in scores:
            podium.append({
                'name': score.player.name,
                'score': score.total_score
            })
        return podium

class PlayerInputSerializer(serializers.Serializer):
    name = serializers.CharField()
    scores = serializers.ListField(child=serializers.IntegerField())


class FullPlaySerializer(serializers.Serializer):
    boardgame = serializers.IntegerField()
    date = serializers.DateTimeField()
    rounds = serializers.IntegerField(min_value=1)
    players = PlayerInputSerializer(many=True)
    wants_calendar_event = serializers.BooleanField(default=False)

    def validate_players(self, value):
        if not value:
            raise serializers.ValidationError("You must include at least a player")
        for player in value:
            if "name" not in player or not player["name"].strip():
                raise serializers.ValidationError("All players must have a name")
            if "scores" not in player or not isinstance(player["scores"], list):
                raise serializers.ValidationError(
                    "Each player must have a score's list")
        return value

    def validate(self, attrs):
        rounds = attrs["rounds"]
        for player in attrs["players"]:
            if len(player["scores"]) != rounds:
                raise serializers.ValidationError(
                    f"The player '{player['name']}' has {len(player['scores'])} scores, but should be {rounds}"
                )
        return attrs


class PlaysByMonthSerializer(serializers.Serializer):
    month = serializers.DateTimeField()
    count = serializers.IntegerField()

    def to_representation(self, instance):
        rep = super().to_representation(instance)

        # Babel maneja el formateo en español correctamente sin depender del sistema
        rep['month'] = format_datetime(instance['month'], "LLLL", locale='es_ES').capitalize()
        return rep
