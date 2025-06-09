from django.db.models import Q
from django_filters import rest_framework as filters
from . import models as library_models

class LibraryFilter(filters.FilterSet):

    class Meta:
        model = library_models.Library
        fields = [
            'title',
            'user',
        ]
