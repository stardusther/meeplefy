from boardgame import serializers as boardgame_serializers
from plays import models as plays_models
from rest_framework import serializers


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
    class Meta:
        model = plays_models.Player
        fields = ['id', 'name', 'user', 'is_main_user']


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
    winner = serializers.SerializerMethodField(read_only=True)
    podium = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = plays_models.Play
        fields = [
            'id', 'user', 'boardgame', 'date',
            'number_of_players', 'number_of_rounds',
            'player_scores', 'rounds', 'boardgame_data',
            'winner', 'podium'
        ]

    def get_winner(self, instance):

        winner = instance.player_scores.order_by('-total_score').first()
        if winner:
            winner = winner.player
            return PlayerSerializer(winner).data
        else:
            return None

    def get_podium(self, instance):
        scores = instance.player_scores.order_by('-total_score')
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
