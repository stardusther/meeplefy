from django.db import models
from django.utils.translation import gettext_lazy as _
from django_extensions.db.models import TimeStampedModel

#########################################

class RoundScoreQuerySet(models.QuerySet):
    def update(self, **kwargs):
        result = super().update(**kwargs)
        # Updates all player scores
        player_score_ids = self.values_list('player_score_id', flat=True).distinct()
        for ps_id in player_score_ids:
            player_score = PlayerScore.objects.get(id=ps_id)
            player_score.update_total_score()
        return result


class RoundScoreManager(models.Manager):
    def get_queryset(self):
        return RoundScoreQuerySet(self.model, using=self._db)

    def update(self, **kwargs):
        return self.get_queryset().update(**kwargs)


#########################################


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

    objects = RoundScoreManager()

    class Meta:
        unique_together=('round', 'player_score')

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        self.player_score.update_total_score()

    def delete(self, *args, **kwargs):
        player_score = self.player_score
        super().delete(*args, **kwargs)
        player_score.update_total_score()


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
    total_score = models.IntegerField(default=0)

    class Meta:
        unique_together = ('play', 'player')
        ordering = ['-total_score']

    def update_total_score(self):
        """Actualiza el total_score según los round_scores relacionados."""
        from django.db.models import Sum
        total = self.round_scores.aggregate(total=Sum('score'))['total'] or 0

        self.total_score = total
        self.save(update_fields=['total_score'])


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

    players = models.ManyToManyField(
        'plays.Player',
        related_name='plays',
        verbose_name='Game players'
    )
    winner = models.ForeignKey(
        'plays.Player',
        related_name='wins',
        on_delete=models.SET_NULL,
        null=True,
    )
    google_event_id = models.CharField(
        max_length=1024,
        null=True,
        blank=True,
        help_text='Google Calendar event ID'
    )
    related_plays = models.ManyToManyField(
        'self',
        symmetrical=True,
        blank=True,
    )


    class Meta:
        verbose_name = 'Play'
        verbose_name_plural = 'Plays'
        ordering = ['-date']

    def update_winner(self):
        winner_score = self.player_scores.order_by('-total_score').first()
        self.winner = winner_score.player if winner_score else None

    def save(self, **kwargs):
        if self.pk:
            self.update_winner()
        super().save(**kwargs)

    @property
    def number_of_players(self):
        return self.player_scores.count()

    @property
    def number_of_rounds(self):
        return self.rounds.count()


class Player(TimeStampedModel):
    name = models.CharField(
        verbose_name='Player name',
        null=False,
        max_length=250
    )

    created_by = models.ForeignKey(
        'user.User',
        related_name='player',
        on_delete=models.CASCADE,  # If the user is deleted their plays are deleted too
        help_text='Meeplefy User that created this player',
        null=True
    )

    account_user = models.OneToOneField(
        'user.User',
        related_name='player_account',
        null=True,
        on_delete=models.CASCADE,
        help_text='Meeplefy User that plays as this player',
    )

    class Meta:
        verbose_name = 'Player'
        verbose_name_plural = 'Players'
        unique_together = ('name', 'created_by')

    def __str__(self):
        return self.name

    @property
    def is_guest(self):
        """ Check if the player is a guest (not associated with any account user)."""
        return self.account_user is None

    @property
    def is_main_user(self):
        """ Check if the player is the main user of the account."""
        return self.account_user == self.created_by
