from django.db import models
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

class LibraryBoardGame(TimeStampedModel):
    # Using this model because manytomany through is a bit difficult to handle this type of
    # relationships
    library = models.ForeignKey(
        Library,
        related_name='library_boardgames',
        on_delete=models.CASCADE
    )
    boardgame = models.ForeignKey(
        'boardgame.BoardGame',
        related_name='boardgame_libraries',
        on_delete=models.CASCADE
    )
    status = models.CharField(
        max_length=50,
        choices=library_choices.BOARDGAME_STATUS_CHOICES,
        default=library_choices.STATUS_OWNED_KEY
    )
    notes = models.TextField(blank=True, null=True)