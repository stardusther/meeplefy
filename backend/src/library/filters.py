from django_filters import rest_framework as filters
from . import models as library_models

class LibraryFilter(filters.FilterSet):
    status = filters.Filter(method='filter_status')

    class Meta:
        model = library_models.Library
        fields = ['status']

    def filter_status(self, queryset, name, value):
        return queryset.filter(boardgames__status=value).distinct()
