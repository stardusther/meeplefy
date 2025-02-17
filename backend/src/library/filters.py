from django.db.models import Q
from django_filters import rest_framework as filters
from . import models as library_models

class LibraryFilter(filters.FilterSet):
    categories = filters.CharFilter(method='filter_categories')
    tags = filters.CharFilter(method='filter_tags')

    class Meta:
        model = library_models.Library
        fields = []

    def filter_categories(self, queryset, name, value):
        """Return the boardgames that have any of the selected categories"""
        category_ids = value.split(',')
        q_objects = Q()

        for category_id in category_ids:
            q_objects |= Q(boardgames__boardgame__categories__id=category_id)

        return queryset.filter(q_objects).distinct()

    def filter_tags(self, queryset, name, value):
        """Return the boardgames that have any of the selected tags"""

        tag_ids = value.split(',')
        q_objects = Q()

        for tag_id in tag_ids:
            q_objects |= Q(boardgames__boardgame__tags__id=tag_id)

        return queryset.filter(q_objects).distinct()