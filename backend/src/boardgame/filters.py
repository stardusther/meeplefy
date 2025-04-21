from django_filters import rest_framework as filters
from . import models as boardgame_models

class UserBoardgameFilter(filters.FilterSet):
    categories = filters.CharFilter(method='filter_categories')
    tags = filters.CharFilter(method='filter_tags')
    library = filters.CharFilter(method='filter_library')
    num_players = filters.CharFilter(method='filter_num_players')
    playing_time = filters.CharFilter(method='filter_playing_time')

    class Meta:
        model = boardgame_models.UserBoardgame
        fields = [
            'boardgame__name',
            'user',
            'status',
            'boardgame',
            'liked'
        ]

    def filter_categories(self, queryset, name, value):
        """Return the boardgames that have any of the selected categories"""
        category_ids = [int(cat_id) for cat_id in value.split(',')]
        return queryset.filter(boardgame__categories__id__in=category_ids).distinct()

    def filter_tags(self, queryset, name, value):
        """Return the boardgames that have any of the selected tags"""
        tag_ids = [int(tag_id) for tag_id in value.split(',')]
        return queryset.filter(boardgame__tags__id__in=tag_ids).distinct()

    def filter_library(self, queryset, name, value):
        """Return the boardgames that are within the selected library"""
        return queryset.filter(libraries__id=int(value)).distinct()

    def filter_num_players(self, queryset, name, value):
        """Return the boardgames for the value number of players"""
        try:
            if value == '8+':
                value = 8
            num_players = int(value)
        except ValueError:
            return queryset.none()

        return queryset.filter(
            boardgame__min_num_players__lte=num_players,  # min_num_players <= num_players
            boardgame__max_num_players__gte=num_players  # max_num_players >= num_players
        ).distinct()

    def filter_playing_time(self, queryset, name, value):
        """Return the games with the value's playing time"""
        try:
            time = int(value)
        except ValueError:
            return queryset.none()

        return queryset.filter(
            boardgame__min_playing_time__lte=time,  # min_num_players <= num_players
            # boardgame__max_playing_time__gte=time  # max_num_players >= num_players
        ).distinct()