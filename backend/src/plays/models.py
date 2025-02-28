from django.db import models
from django_extensions.db.models import TimeStampedModel
from django.utils.translation import gettext_lazy as _

# Create your models here.
class Play(TimeStampedModel):
    user = models.ForeignKey(
        'user.User',
        related_name='plays',
        on_delete=models.CASCADE  # If the user is deleted their plays are deleted too
    )
    boardgame = models.ForeignKey(
        'boardgame.UserBoardgame',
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


class PlayerScore(TimeStampedModel):
    player_name = models.CharField(
        verbose_name='Player name',
        null=False,
        max_length=250
    )
    play = models.ForeignKey(Play, on_delete=models.CASCADE, related_name="player_scores")
    total_score = models.IntegerField(default=0, verbose_name=_('Total score'))

class Round(TimeStampedModel):
    play = models.ForeignKey(Play, on_delete=models.CASCADE, related_name="rounds")
    round_number = models.PositiveIntegerField(verbose_name=_('Round number'))

class RoundScore(models.Model):
    round = models.ForeignKey(Round, on_delete=models.CASCADE, related_name="round_scores")
    player = models.ForeignKey('user.User', on_delete=models.CASCADE, related_name="round_scores")
    score = models.IntegerField()