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
router.register(r'player_score', plays_views.PlayerScoreView, basename="player_score")
router.register(r'round', plays_views.RoundView, basename="round")
router.register(r'round_score', plays_views.RoundScoreView, basename="round_score")
router.register(r'player', plays_views.PlayerView, basename="player")

urlpatterns = [
    path('', include((router.urls, "play"), namespace="play")),
    path('', include((router.urls, "player_score"), namespace="player_score")),

]