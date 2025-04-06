# Django imports
from django.urls import include, path
# DRF imports
from rest_framework import routers

# App imports
from . import views as boardgame_views

# To register all the urls, add one for each view created
router = routers.DefaultRouter()
# Boardgame view set endpoints
router.register(r'boardgame', boardgame_views.BoardGameView, basename="boardgame")
router.register(r'boardgame_category', boardgame_views.BoardGameCategoryView, basename="boardgame_category")
router.register(r'user_boardgame', boardgame_views.UserBoardgameView, basename="user_boardgame")
router.register(r'boardgame_tag', boardgame_views.BoardGameTagView, basename="boardgame_tag")
router.register(r'boardgame_price', boardgame_views.BoardgamePriceView, basename="boardgame_price")

urlpatterns = [
    path('', include((router.urls, "boardgame"), namespace="boardgame")),
    path('', include((router.urls, "boardgame_category"), namespace="boardgame_category")),
    path('', include((router.urls, "user_boardgame"), namespace="user_boardgame")),
    path('', include((router.urls, "boardgame_tag"), namespace="boardgame_tag")),
    path('', include((router.urls, "boardgame_price"), namespace="boardgame_price")),
]
