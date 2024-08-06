# Django imports
from django.urls import include, path
# DRF imports
from rest_framework import routers
# App imports
from user import views as user_views

# To register all the urls, add one for each view created
router = routers.DefaultRouter()
# User view set endpoints
router.register(r'user', user_views.UserViewSet, basename="user")

urlpatterns = [
    path('', include((router.urls, "user"), namespace="user")),
]
