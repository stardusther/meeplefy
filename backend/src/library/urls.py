# Django imports
from django.urls import include, path
# DRF imports
from rest_framework import routers
# App imports
from . import views as library_views

# To register all the urls, add one for each view created
router = routers.DefaultRouter()
# Boardgame view set endpoints
router.register(r'library', library_views.LibraryView, basename="library")
router.register(r'library_boardgame', library_views.LibraryBoardgameView, basename="library_boardgame")

urlpatterns = [
    path('', include((router.urls, "library"), namespace="library")),
]
