from django.db.models.signals import post_save
from django.dispatch import receiver
import logging
from plays.models import PlayerScore

logger = logging.getLogger(__name__)


@receiver(post_save, sender=PlayerScore)
def update_play_winner_on_score_change(sender, instance, **kwargs):
    play = instance.play
    if play:
        play.update_winner()
        play.save(update_fields=['winner'])  # only update the winner field
