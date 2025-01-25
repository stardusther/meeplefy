from django_filters import rest_framework as filters
from . import models as boardgame_models

class UserBoardgameFilter(filters.FilterSet):

    class Meta:
        model = boardgame_models.UserBoardgame
        fields = [
            'boardgame__name',
            'user',
            'status'
        ]
