from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model
from boardgame.models import UserBoardgame
from library.models import Library

import logging

logger = logging.getLogger(__name__)


@receiver(pre_save, sender=UserBoardgame)
def store_previous_status(sender, instance, **kwargs):
    """
    Guarda el estado anterior de la instancia antes de ser guardada.
    """
    if instance.pk:
        try:
            old_instance = UserBoardgame.objects.get(pk=instance.pk)
            instance._old_status = old_instance.status
            instance._old_liked = old_instance.liked
        except UserBoardgame.DoesNotExist:
            instance._old_status = None
            instance._old_liked = None
    else:
        instance._old_status = None
        instance._old_liked = None


@receiver(post_save, sender=UserBoardgame)
def update_owned_and_liked_boardgames(sender, instance, created, **kwargs):
    """
    Actualiza las bibliotecas del usuario según el estado de UserBoardgame.
    """
    owned_library, _ = Library.objects.get_or_create(
        user=instance.user,
        title='Juegos en mi colección',
    )

    liked_library, _ = Library.objects.get_or_create(
        user=instance.user,
        title='Juegos que me gustan',
    )

    print(f"Updating libraries for user: {instance.user.username}, created: {created}")

    old_status = getattr(instance, '_old_status', None)
    new_status = instance.status

    # Delete if the status has changed and is no longer 'owned'
    if old_status == 'owned' and new_status != 'owned':
        owned_library.boardgames.remove(instance)
    if new_status == 'owned':
        owned_library.boardgames.add(instance)

    # Add the boardgame to the appropriate library based on the liked boolean
    old_liked = getattr(instance, '_old_liked', None)
    new_liked = instance.liked

    if old_liked and not new_liked:  # If it was liked and is no longer liked
        liked_library.boardgames.remove(instance)
    if new_liked:
        liked_library.boardgames.add(instance)

    logger.info(f"Libraries updated for user: {instance.user.username}")
