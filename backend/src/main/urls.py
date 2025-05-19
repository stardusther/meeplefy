"""main URL Configuration

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
# Django imports
from django.contrib import admin
from django.urls import include, path, re_path
from django.conf import settings
from django.conf.urls.static import static
# DRF imports
from rest_framework import permissions
from rest_framework.routers import DefaultRouter
from drf_yasg.views import get_schema_view
from drf_yasg import openapi
# App imports
from user.urls import router as user_router
from boardgame.urls import router as boardgame_router
from library.urls import router as library_router
from plays.urls import router as play_router
from google_calendar_api.urls import router as google_router


# Set the schema view for swagger
schema_view = get_schema_view(
   info=openapi.Info(
      title="Meeplefy API",
      default_version='0.1.0',
      description="App to manage a game library",
      terms_of_service="https://www.google.com/policies/terms/",
      contact=openapi.Contact(name="Esther García Gallego", email="29974046+stardusther@users.noreply.github.com"),
   ),
   public=True,
   permission_classes=[permissions.AllowAny,],
)

router = DefaultRouter()
# Add user urls
router.registry.extend(user_router.registry)
router.registry.extend(boardgame_router.registry)
router.registry.extend(library_router.registry)
router.registry.extend(play_router.registry)
router.registry.extend(google_router.registry)


urlpatterns = [
    # Google auth
    # path('auth/', include('social_django.urls', namespace='social')),
    # Include the urls from the apps
    re_path(r'^api/', include(router.urls)),
    # Admin
    path('admin/', admin.site.urls),
    # Swagger
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('redoc', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
]


if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
