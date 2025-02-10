# Django imports
from django.urls import include, path
# DRF imports
from rest_framework import routers
# App imports
from . import views as plays_views

# To register all the urls, add one for each view created
router = routers.DefaultRouter()
# Boardgame view set endpoints
router.register(r'play', plays_views.PlayView, basename="play")

urlpatterns = [
    path('', include((router.urls, "play"), namespace="play")),
    # path('', include((router.urls, "boardgame_category"), namespace="boardgame_category")),
    # path('', include((router.urls, "user_boardgame"), namespace="user_boardgame")),
]