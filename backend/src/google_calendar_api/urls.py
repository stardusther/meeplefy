# Django imports
from django.urls import include, path
# DRF imports
from rest_framework import routers
# App imports
from . import views

router = routers.DefaultRouter()
router.register(r'google/oauth', views.GoogleOAuthViewSet, basename='google_oauth')

urlpatterns = [
    path('', include((router.urls, "google"), namespace="google")),
]
