from django_filters import rest_framework as filters
from . import models as boardgame_models

class UserBoardgameFilter(filters.FilterSet):
    categories = filters.CharFilter(method='filter_categories')
    tags = filters.CharFilter(method='filter_tags')
    library = filters.CharFilter(method='filter_library')

    class Meta:
        model = boardgame_models.UserBoardgame
        fields = [
            'boardgame__name',
            'user',
            'status',
        ]

    def filter_categories(self, queryset, name, value):
        """Return the boardgames that have any of the selected categories"""
        category_ids = [int(cat_id) for cat_id in value.split(',')]
        print('Category ids', category_ids)

        return queryset.filter(boardgame__categories__id__in=category_ids).distinct()

    def filter_tags(self, queryset, name, value):
        """Return the boardgames that have any of the selected tags"""
        tag_ids = [int(tag_id) for tag_id in value.split(',')]
        return queryset.filter(boardgame__tags__id__in=tag_ids).distinct()

    def filter_library(self, queryset, name, value):
        """Return the boardgames that are within the selected library"""
        return queryset.filter(libraries__id=int(value)).distinct()
