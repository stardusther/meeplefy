# Django imports
from model_bakery import baker
from rest_framework.test import APITestCase
# DRF imports
from django.urls import reverse
from rest_framework.authtoken.models import Token
# App imports
from user.models import User

class UserViewTestCase(APITestCase):

    def setUp(self):
        self.user = User.objects.create_superuser(
            email='testuser@example.com',
            password='testpassword',
            first_name='Test',
            last_name='User'
        )
        self.token = Token.objects.create(user=self.user, key=12345)

    def test_user_login(self):
        response = self.client.post(
            reverse('v1:user-login'),
            data={'email': self.user.email, 'password': 'testpassword'}
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['token'], self.token.key)

    def test_user_list(self):
        response = self.client.get(
            reverse('v1:user-list'),
            headers={'Authorization': f'Token {self.token.key}'}
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data['results']), 1)


