from django.db import models
from django.db.models import ForeignKey
from django.utils.translation import gettext_lazy as _
from django_extensions.db.models import TimeStampedModel

from . import choices as boardgame_choices


class BoardgameCategory(TimeStampedModel):
    key = models.CharField(verbose_name='Category searchable key', null=True, max_length=250)
    name = models.CharField(
        verbose_name='Category name',
        null=False,
        max_length=250
    )

    class Meta:
        verbose_name = _('Board game category')
        verbose_name_plural = _('Board game categories')

class BoardgameTag(TimeStampedModel):
    key = models.CharField(verbose_name='tag searchable key', null=True, max_length=250)
    name = models.CharField(
        verbose_name='Tag name',
        null=False,
        max_length=250
    )

    class Meta:
        verbose_name = _('Board game tag')
        verbose_name_plural = _('Board game tags')

class Boardgame(TimeStampedModel):
    name = models.CharField(
        verbose_name='Board Game name',
        max_length=512
    )
    description = models.TextField(
        verbose_name='Board Game description',
        null=True,
        blank=True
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
        BoardgameCategory,
        verbose_name='Categories',
        related_name='category_boardgames',
        blank=True
    )
    tags = models.ManyToManyField(
        BoardgameTag,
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


class UserBoardgame(TimeStampedModel):
    user = models.ForeignKey(
        'user.User',
        related_name='games',
        on_delete=models.CASCADE  # If the user is deleted their games status get deleted too
    )
    boardgame = models.ForeignKey(
        'boardgame.Boardgame',
        related_name='boardgame_libraries',
        on_delete=models.CASCADE
    )
    status = models.CharField(
        max_length=50,
        choices=boardgame_choices.BOARDGAME_STATUS_CHOICES,
        null=True
    )
    liked = models.BooleanField(
        verbose_name='Is liked?',
        help_text='Is the boardgame liked by the user?',
        default=False
    )
    class Meta:
        verbose_name = _('User board game')
        verbose_name_plural = _('User board games')
        unique_together = ('user', 'boardgame')


class BoardgamePrice(TimeStampedModel):
    boardgame = ForeignKey(
        'boardgame.Boardgame',
        related_name='prices',
        verbose_name='Boardgame',
        on_delete=models.CASCADE
    )
    total_price = models.DecimalField(verbose_name='Boardgame price with shipping', max_digits=10,
                                      decimal_places=2)
    base_price = models.DecimalField(verbose_name='Boardgame price', max_digits=10,
                                     decimal_places=2)
    shipping = models.DecimalField(verbose_name='Shipping price', max_digits=10, decimal_places=2,
                                   null=True)
    discount = models.DecimalField(verbose_name='Price Discount', max_digits=10, decimal_places=2,
                                   null=True)
    link = models.URLField(verbose_name='Store link', max_length=1024, null=True)
    store_name = models.CharField(verbose_name='Store name', max_length=512, null=True)
    stock = models.BooleanField(verbose_name='In stock?',
                                null=True)  # If stock is null then it's a 'maybe'
