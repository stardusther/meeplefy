from django.utils.translation import gettext as _

TYPE_BOARDGAME_KEY = 'boardgame'
TYPE_BOARDGAME_STR = _('Boardgame')

TYPE_EXPANSION_KEY = 'expansion'
TYPE_EXPANSION_STR = _('Expansion')


BOARDGAME_TYPES = (
    (TYPE_BOARDGAME_KEY, TYPE_BOARDGAME_STR),
    (TYPE_EXPANSION_KEY, TYPE_EXPANSION_STR),
)