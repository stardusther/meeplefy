# DRF imports
from rest_framework.test import APITestCase, APIClient
from rest_framework.authtoken.models import Token
from rest_framework import status
from model_bakery import baker
# App imports
from library.models import Library
from user.models import User
from boardgame.models import Boardgame


class LibraryViewSetTestCase(APITestCase):

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email="libraryuser@example.com",
                                             password="securepassword",
                                             username="libraryuser@example.com")
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")
        self.library = Library.objects.create(title="My Library", user=self.user)

    def test_list_libraries(self):
        response = self.client.get("/api/library/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_library(self):
        response = self.client.post("/api/library/", {"title": "New Library",
                                                      "user":self.user.id})
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_edit_library(self):
        response = self.client.patch(f"/api/library/{self.library.id}",
                                     {"title": "Edited Library"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.library.refresh_from_db()
        self.assertEqual(self.library.title, "Edited Library")

    def test_add_boardgames_to_library(self):
        boardgame = baker.make(Boardgame)
        response = self.client.post(f"/api/library/{self.library.id}/add_boardgames/",
                                    {'boardgame_ids': [int(boardgame.id)]})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Check the game was actually add to the library
        response = self.client.get(f"/api/library/{self.library.id}/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn(boardgame.id, [game["boardgame_data"]["id"] for game in response.data["boardgames_data"]])

    def test_remove_boardgames_from_library(self):
        # Create and add a boardgame to the library
        boardgame = baker.make(Boardgame)

        add_response = self.client.post(
            f"/api/library/{self.library.id}/add_boardgames/",
            {'boardgame_ids': [boardgame.id]}
        )
        self.assertEqual(add_response.status_code, status.HTTP_200_OK)

        # Confirm boardgame was added
        get_response = self.client.get(f"/api/library/{self.library.id}/")
        self.assertEqual(get_response.status_code, status.HTTP_200_OK)
        self.assertIn(
            boardgame.id,
            [game["boardgame_data"]["id"] for game in get_response.data["boardgames_data"]]
        )

        # Remove the boardgame from the library
        remove_response = self.client.post(
            f"/api/library/{self.library.id}/",
            {'boardgame_ids': [boardgame.id]}
        )
        self.assertEqual(remove_response.status_code, status.HTTP_200_OK)

        # Confirm boardgame was removed
        final_response = self.client.get(f"/api/library/{self.library.id}/")
        self.assertEqual(final_response.status_code, status.HTTP_200_OK)
        self.assertNotIn(
            boardgame.id,
            [game["boardgame_data"]["id"] for game in final_response.data["boardgames_data"]]
        )
