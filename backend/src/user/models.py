# Django imports
from django.db import models
from django.contrib.auth.models import AbstractUser, Group, Permission
from django.core.validators import EmailValidator
from django.utils.translation import gettext_lazy as _

# Create your models here.

class User(AbstractUser):
    """
    Class to store the database users.

    Attributes
        email: The user's email. It must be unique, as it is the user's login
        password: The user's password. It is encrypted
    """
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
    REQUIRED_FIELDS = ['username']

    class Meta:
        verbose_name = _('User')
        verbose_name_plural = _('Users')
