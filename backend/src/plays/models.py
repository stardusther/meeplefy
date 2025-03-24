from django.db import models
from django.utils.translation import gettext_lazy as _
from django_extensions.db.models import TimeStampedModel


# Create your models here.
class Round(TimeStampedModel):
    play = models.ForeignKey(
    'plays.Play',
         on_delete=models.CASCADE,
         related_name="rounds"
    )
    round_number = models.PositiveIntegerField(verbose_name=_('Round number'))
    class Meta:
        unique_together=('round_number', 'play')

class RoundScore(models.Model):
    round = models.ForeignKey(Round, on_delete=models.CASCADE, related_name="round_scores")
    player_score = models.ForeignKey('plays.PlayerScore', on_delete=models.CASCADE, related_name="round_scores")
    score = models.IntegerField()

    class Meta:
        unique_together=('round', 'player_score')

class PlayerScore(TimeStampedModel):
    player = models.ForeignKey(
        'plays.Player',
        on_delete=models.CASCADE,
        related_name='player_score'
    )
    play = models.ForeignKey(
        'plays.Play',
        on_delete=models.CASCADE,
        related_name="player_scores"
    )

    @property
    def total_score(self):
        """Calculates the total score of all rounds"""
        total = 0
        for round in self.round_scores.all():
            total += round.score
        return total

    class Meta:
        unique_together = ('play', 'player')

class Play(TimeStampedModel):
    user = models.ForeignKey(
        'user.User',
        related_name='plays',
        on_delete=models.CASCADE  # If the user is deleted their plays are deleted too
    )
    boardgame = models.ForeignKey(
        'boardgame.Boardgame',
        related_name='plays',
        on_delete=models.CASCADE
    )
    date = models.DateTimeField(verbose_name=_('Play date'))

    @property
    def number_of_players(self):
        return self.player_scores.count()

    @property
    def number_of_rounds(self):
        return self.rounds.count()

    @property
    def winner(self):
        return self.player_scores.order_by('-total_score').first()


class Player(TimeStampedModel):
    name = models.CharField(
        verbose_name='Player name',
        null=False,
        max_length=250
    )
    user = models.ForeignKey(
        'user.User',
        related_name='player',
        on_delete=models.CASCADE,  # If the user is deleted their plays are deleted too
        help_text='User ',
        null=True
    )
