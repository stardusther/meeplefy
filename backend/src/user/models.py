# Django imports
from django.db import models
from django.contrib.auth.models import AbstractUser, Group, Permission
from django.core.validators import EmailValidator
from django.utils.translation import gettext_lazy as _

# Create your models here.

class User(AbstractUser):
    email = models.CharField(
        verbose_name=_("Email"),
        unique=True,
        validators=[EmailValidator(message=_("Invalid email"))],
        max_length=254,
        error_messages={
            "unique": _("This email is already registered.")
        },
    )
    password = models.CharField(verbose_name=_("Password"), max_length=255, blank=False)

    USERNAME_FIELD = "email"
    EMAIL_FIELD = "email"
    AbstractUser._meta.get_field("username").blank = True

    REQUIRED_FIELDS = ['username']
