from django.db import models
from django_extensions.db.models import TimeStampedModel
from django.utils.translation import gettext_lazy as _

# Create your models here.
class Library(TimeStampedModel):
    name = models.CharField(
        verbose_name='Library name',
        null=False,
        max_length=512
    )
    user = models.ForeignKey(
        'user.User',
        related_name='users_library',
        on_delete=models.CASCADE  # If the user is deleted their libraries get deleted too
    )
    boardgames = models.ManyToManyField(
        'boardgame.BoardGame',
        verbose_name='Library Boardgames',
        related_name='boardgames_library',
        blank=True
    )