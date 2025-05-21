from django.db import models
from django_extensions.db.models import TimeStampedModel
from user.models import User


class GoogleCredentials(TimeStampedModel):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    token = models.TextField()
    refresh_token = models.TextField()
    token_uri = models.CharField(max_length=255)
    client_id = models.CharField(max_length=255)
    client_secret = models.CharField(max_length=255)
    scopes = models.TextField()
    calendar_id = models.CharField(max_length=255, null=True, blank=True)

    def __str__(self):
        return f"Credencials of {self.user.name} {self.user.last_name}"

# Create your models here.
