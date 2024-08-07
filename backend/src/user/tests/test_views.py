# Django imports
from model_bakery import baker
from django.urls import reverse
from django.contrib.auth.hashers import make_password
# DRF imports
from rest_framework.test import APITestCase
from rest_framework.authtoken.models import Token
# App imports
from user.models import User

class UserViewTestCase(APITestCase):

    def setUp(self):
        self.email = 'testuser@example.com'
        self.password = 'testpassword'

        self.user = User.objects.create_superuser(
            username='testuser',
            email=self.email,
            password=self.password,
            first_name='Test',
            last_name='User'
        )
        self.token = Token.objects.create(user=self.user, key=12345)


    def test_user_login_with_valid_credentials(self):
        response = self.client.post(
            reverse('user-login'),
            data={'email': self.email, 'password': self.password}
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['email'], self.email)  # Check if user is authenticated

    def test_user_login_with_invalid_credentials(self):
        response = self.client.post(
            reverse('user-login'),
            data={'email': self.email, 'password': 'wrongpassword'}
        )
        self.assertEqual(response.status_code, 400)

    def test_user_list(self):
        response = self.client.get(
            reverse('user-list'),
            headers={'Authorization': f'Token {self.token.key}'}
        )
        self.assertEqual(response.status_code, 200)


