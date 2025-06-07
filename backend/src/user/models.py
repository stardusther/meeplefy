# Django imports
from django.db import models
from django.contrib.auth.models import AbstractUser, Group, Permission
from django.core.validators import EmailValidator
from django.utils.translation import gettext_lazy as _

# Create your models here.

class User(AbstractUser):
    """
    Class to store Meeplefy users.

    Attributes:
        email (CharField): The user's email. It must be unique, as it is the user's login
        password (TextField): The user's password. It is encrypted
    """
    email = models.CharField(
        verbose_name=_("Email"),
        unique=True,
        validators=[EmailValidator(message=_("Invalid email format."))],
        max_length=255,
        error_messages={
            "unique": _("This email is already registered.")
        },
        help_text=_("The email will be used as the username.")
    )
    username = models.CharField(
        verbose_name=_("Username"),
        max_length=255,
        help_text=_("The user's username."),
        null=True
    )
    password = models.CharField(
        verbose_name=_("Password"),
        max_length=255,
        blank=False,
        help_text=_("The user's password. It is encrypted.")
    )
    picture = models.ImageField(
        verbose_name=_("Profile picture"),
        upload_to="profile_pictures/",
        null=True,
        help_text=_("The user's profile picture.")
    )
    is_active = models.BooleanField(
        verbose_name=_("Is active"),
        default=True,
        help_text=_("Indicates if the user is active.")
    )
    bgg_username = models.CharField(
        verbose_name=_("Username"),
        max_length=255,
        help_text=_("The user's username."),
        null=True
    )
    boardgames = models.ManyToManyField(
        'boardgame.UserBoardgame',
        related_name='boardgames',
    )
    num_failed_logins = models.IntegerField(
        verbose_name=_("Number of failed logins"),
        default=0
    )
    last_login = models.DateTimeField(
        null=True,
        verbose_name=_("Datetime of last login"),
    )
    locked_until = models.DateTimeField(
        null=True,
        verbose_name=_("Locked until"),
        help_text=_("The datetime until which the account is blocked")
    )

    USERNAME_FIELD = "email"
    EMAIL_FIELD = "email"
    REQUIRED_FIELDS = ['username']

    class Meta:
        verbose_name = _('User')
        verbose_name_plural = _('Users')

    def save(self, *args, **kwargs):
        """
        Overriding the save method to set the email to lowercase before saving the user.
        """
        self.email = self.email.lower()
        if not self.username:
            self.username = self.email
        elif self.player_account and self.player_account.name != self.username:
            self.player_account.name = self.username
            self.player_account.save()
        super(User, self).save(*args, **kwargs)
