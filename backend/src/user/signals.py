from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model
from your_app.models import Player

User = get_user_model()


@receiver(post_save, sender=User)
def create_player_for_user(sender, instance, created, **kwargs):
    if created and not hasattr(instance, 'player_account'):
        Player.objects.create(
            name=instance.username,
            created_by=instance,
            account_user=instance,
        )
