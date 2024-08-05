# Django imports
from django.urls import include, re_path
# DRF imports
from rest_framework import routers
# App imports
from user import views as user_views

# To register all the urls, add one for each view created
router = routers.DefaultRouter()

router.register(r'user', user_views.UserViewSet, basename="user")

urlpatterns = [
    re_path(r"^", include(router.urls)),
]

print('hola')