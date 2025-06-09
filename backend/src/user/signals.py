from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model
from plays.models import Player
import logging

User = get_user_model()

logger = logging.getLogger(__name__)
@receiver(post_save, sender=User)
def create_player_for_user(sender, instance, created, **kwargs):
    logger.info(f"Signal triggered for {instance.username}, created={created}")

    if created:
        Player.objects.get_or_create(
            account_user=instance,
            defaults={
                'name': instance.username,
                'created_by': instance,
            }
        )

