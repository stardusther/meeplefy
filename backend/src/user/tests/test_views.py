# Django imports
from model_bakery import baker
from django.urls import reverse
from django.contrib.auth.hashers import make_password
# DRF imports
from rest_framework.test import APITestCase, APIClient
from rest_framework.authtoken.models import Token
from rest_framework import status
# App imports
from user.models import User

class UserViewTestCase(APITestCase):

    def setUp(self):
        self.email = 'test@example.com'
        self.password = 'securepassword'
        self.client = APIClient()
        self.user = User.objects.create_user(email="test@example.com", password="securepassword",
                                             username='test@example.com')
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")

    def test_user_registration(self):
        response = self.client.post("/api/user/",
                                    {"email": "newuser@example.com", "password": self.password})
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_user_login(self):
        response = self.client.post("/api/user/login/", {"email": self.email, "password": self.password})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("token", response.data)

    def test_user_login_with_invalid_credentials(self):
        response = self.client.post("/api/user/login/",
                                    {"email": self.email, "password": "wrongpassword"})
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_user_list_non_admin(self):
        """Try to list the users as a non-admin user"""
        response = self.client.get("/api/user/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_user_list(self):
        admin_user = User.objects.create_superuser(email="admin@example.com",
                                                   password=self.password,
                                                   username="admin@example.com")
        token = Token.objects.create(user=admin_user)

        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")
        response = self.client.get("/api/user/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_user_logout(self):
        response = self.client.post("/api/user/logout/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_get_current_user(self):
        response = self.client.get("/api/user/current_user/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["email"], "test@example.com")

