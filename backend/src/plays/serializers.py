from rest_framework import serializers
from plays import models as plays_models

class RoundScoreSerializer(serializers.ModelSerializer):
    player_name = serializers.CharField(source="player.username", read_only=True)  # Devuelve el nombre del usuario

    class Meta:
        model = plays_models.RoundScore
        fields = ['id', 'round', 'player_score', 'player_name', 'score']


class RoundSerializer(serializers.ModelSerializer):
    round_scores = RoundScoreSerializer(many=True, read_only=True)  # Incluir puntuaciones anidadas

    class Meta:
        model = plays_models.Round
        fields = ['id', 'play', 'round_number', 'round_scores']


class PlayerScoreSerializer(serializers.ModelSerializer):
    class Meta:
        model = plays_models.PlayerScore
        fields = ['id', 'player_name', 'play', 'total_score']


class PlaySerializer(serializers.ModelSerializer):
    player_scores = PlayerScoreSerializer(many=True, read_only=True)
    rounds = RoundSerializer(many=True, read_only=True)
    winner = serializers.SerializerMethodField()

    class Meta:
        model = plays_models.Play
        fields = [
            'id', 'user', 'boardgame', 'date',
            'number_of_players', 'number_of_rounds',
            'winner', 'player_scores', 'rounds'
        ]

    def get_winner(self, obj):
        winner = obj.winner
        if winner:
            return {
                'player_name': winner.player_name,
                'total_score': winner.total_score
            }
        return None
