from django.db import models
from django.db.models import ManyToManyField
from django_extensions.db.models import TimeStampedModel
from django.utils.translation import gettext_lazy as _

# App imports
from library import choices as library_choices

# Create your models here.
class Library(TimeStampedModel):
    title = models.CharField(
        verbose_name='Library title',
        null=False,
        max_length=512
    )
    user = models.ForeignKey(
        'user.User',
        related_name='users_library',
        on_delete=models.CASCADE  # If the user is deleted their libraries get deleted too
    )
    boardgames = ManyToManyField(
        'boardgame.UserBoardgame',
        related_name='libraries',
    )

    class Meta:
        verbose_name = _('Library')
        verbose_name_plural = _('Libraries')
        ordering = ['title']
        unique_together = (
            'title',
            'user',
        )
