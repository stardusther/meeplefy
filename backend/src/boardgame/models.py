from django.db import models
from django_extensions.db.models import TimeStampedModel
from django.utils.translation import gettext_lazy as _

from . import choices as boardgame_choices


class BoardGameCategory(TimeStampedModel):
    key = models.CharField(verbose_name='Category searchable key', null=True, max_length=250)
    name = models.CharField(
        verbose_name='Category name',
        null=False,
        max_length=250
    )

    class Meta:
        verbose_name = _('Board game category')
        verbose_name_plural = _('Board game categories')

class BoardGameTag(TimeStampedModel):
    key = models.CharField(verbose_name='tag searchable key', null=True, max_length=250)
    name = models.CharField(
        verbose_name='Tag name',
        null=False,
        max_length=250
    )

    class Meta:
        verbose_name = _('Board game tag')
        verbose_name_plural = _('Board game tags')

class BoardGame(TimeStampedModel):
    name = models.CharField(
        verbose_name='Board Game name',
        max_length=512
    )
    type = models.CharField(
        choices=boardgame_choices.BOARDGAME_TYPES,
        verbose_name='Board Game type',
        max_length=250,
        default=boardgame_choices.TYPE_BOARDGAME_KEY
    )
    average_rating = models.FloatField(
        verbose_name='Average rating',
        null=True
    )
    categories = models.ManyToManyField(
        BoardGameCategory,
        verbose_name='Categories',
        related_name='category_boardgames',
        blank=True
    )
    tags = models.ManyToManyField(
        BoardGameCategory,
        verbose_name='Tags',
        related_name='tags_boardgames',
        blank=True
    )
    bgg_id = models.IntegerField(
        verbose_name='BoardGameGeek ID',
        unique=True,
        null=True
    )
    thumbnail = models.URLField(
        verbose_name='Thumbnail URL',
        null=True
    )
    image = models.URLField(
        verbose_name='Image URL',
        null=True
    )
    min_num_players = models.IntegerField(
        verbose_name='Minumum number of players',
        null=True
    )
    max_num_players =  models.IntegerField(
        verbose_name='Maximum number of players',
        null=True
    )
    min_playing_time = models.IntegerField(
        verbose_name='Minimum playing time',
        null=True
    )
    max_playing_time = models.IntegerField(
        verbose_name='Maximum playing time',
        null=True
    )
    publication_year = models.IntegerField(
        verbose_name='Publication year',
        null=True
    )

    class Meta:
        verbose_name = _('Board game')
        verbose_name_plural = _('Board games')

