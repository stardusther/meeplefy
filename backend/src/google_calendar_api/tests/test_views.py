# tests/test_google_calendar.py

from rest_framework.test import APITestCase, APIClient
from django.contrib.auth import get_user_model
from rest_framework.authtoken.models import Token
from google_calendar_api.models import GoogleCredentials
from rest_framework import status

User = get_user_model()


class GoogleCalendarAPITestCase(APITestCase):

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="calendaruser@example.com",
            password="securepassword",
            username="calendaruser"
        )
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")

        # Credenciales falsas — reemplaza si usas mocks o tokens reales
        self.creds = GoogleCredentials.objects.create(
            user=self.user,
            token="fake-token",
            refresh_token="fake-refresh",
            token_uri="https://oauth2.googleapis.com/token",
            client_id="fake-client-id",
            client_secret="fake-client-secret",
            scopes="https://www.googleapis.com/auth/calendar"
        )

    def test_create_calendar(self):
        res = self.client.get("/api/google/oauth/create_calendar/")
        self.assertIn(res.status_code, [200, 201])
        self.assertIn("calendar_id", res.data)

    def test_create_event(self):
        payload = {
            "title": "Test Event",
            "description": "Description",
            "start": "2025-06-01T10:00:00",
            "end": "2025-06-01T11:00:00"
        }
        res = self.client.post("/api/google/oauth/create_event/", payload)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn("event_id", res.data)
        self.event_id = res.data["event_id"]

    def test_update_event(self):
        self.test_create_event()  # create and store the event id

        payload = {
            "event_id": self.event_id,
            "title": "Updated Event Title",
            "description": "Updated",
            "start": "2025-06-01T11:00:00",
            "end": "2025-06-01T12:00:00"
        }
        res = self.client.patch("/api/google/oauth/update_event/", payload)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["event_id"], self.event_id)

    def test_list_events(self):
        res = self.client.get("/api/google/oauth/list_events/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("events", res.data)

    def test_delete_event(self):
        self.test_create_event()  # create and store the event id

        res = self.client.delete("/api/google/oauth/delete_event/", {"event_id": self.event_id})
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_delete_calendar(self):
        res = self.client.delete("/api/google/oauth/delete_calendar/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
