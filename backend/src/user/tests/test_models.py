# Django imports
from django.test import TestCase
from model_bakery import baker
# DRF imports
from rest_framework.authtoken.models import Token
# App imports
from user.models import User

class UserModelTestCase(TestCase):

    def test_user_creation(self):
        self.user = User.objects.create_superuser(
            email='testuser@example.com',
            password='testpassword',
            first_name='Test',
            last_name='User'
        )
        self.assertEqual(self.user.email, 'testuser@example.com')
        self.assertEqual(self.user.first_name, 'Test')
        self.assertEqual(self.user.last_name, 'User')
        self.assertTrue(self.user.is_active)
        self.assertFalse(self.user.is_staff)
        self.assertTrue(self.user.is_superuser)