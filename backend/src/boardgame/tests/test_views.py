# DRF imports
from rest_framework.test import APITestCase, APIClient
from rest_framework.authtoken.models import Token
from rest_framework import status
from model_bakery import baker
# App imports
from user.models import User
from boardgame.models import Boardgame, BoardgameCategory, BoardgameTag, UserBoardgame


class BoardgameViewSetTestCase(APITestCase):

    def setUp(self):
        self.client = APIClient()
        self.admin_user = User.objects.create_superuser(username="admin", email="admin@example.com",
                                                        password="securepassword")
        self.normal_user = User.objects.create_user(username="user", email="user@example.com",
                                                    password="securepassword")
        self.admin_token = Token.objects.create(user=self.admin_user)
        self.user_token = Token.objects.create(user=self.normal_user)
        self.boardgame = Boardgame.objects.create(name="Catan", bgg_id=12345)

    def test_list_boardgames_as_admin(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token.key}")
        response = self.client.get("/api/boardgame/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_list_boardgames_as_user(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.user_token.key}")
        response = self.client.get("/api/boardgame/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_boardgame_as_admin(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token.key}")
        response = self.client.post("/api/boardgame/", {"name": "Azul", "bgg_id": 67890})
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_create_boardgame_as_user(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.user_token.key}")
        response = self.client.post("/api/boardgame/", {"name": "Azul", "bgg_id": 67890})
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_retrieve_boardgame(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token.key}")
        response = self.client.get(f"/api/boardgame/{self.boardgame.id}/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_update_boardgame_as_admin(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token.key}")
        response = self.client.patch(f"/api/boardgame/{self.boardgame.id}/",
                                     {"name": "Catan Plus"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.boardgame.refresh_from_db()
        self.assertEqual(self.boardgame.name, "Catan Plus")

    def test_update_boardgame_as_user(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.user_token.key}")
        response = self.client.patch(f"/api/boardgame/{self.boardgame.id}/",
                                     {"name": "Catan Plus"})
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_delete_boardgame_as_admin(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token.key}")
        response = self.client.delete(f"/api/boardgame/{self.boardgame.id}/")
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_delete_boardgame_as_user(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.user_token.key}")
        response = self.client.delete(f"/api/boardgame/{self.boardgame.id}/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class BoardgameCategoryViewSetTestCase(APITestCase):

    def setUp(self):
        self.client = APIClient()
        self.admin_user = User.objects.create_superuser(username="user", email="admin@example.com",
                                                        password="securepassword")
        self.token = Token.objects.create(user=self.admin_user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")
        self.category = BoardgameCategory.objects.create(name="Strategy", key="strategy")

    def test_list_categories(self):
        response = self.client.get("/api/boardgame_category/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_category(self):
        response = self.client.post("/api/boardgame_category/", {"name": "Family",
                                                                   "key": "family"})
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_retrieve_category(self):
        response = self.client.get(f"/api/boardgame_category/{self.category.id}/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)


class BoardgameTagViewSetTestCase(APITestCase):

    def setUp(self):
        self.client = APIClient()
        self.admin_user = User.objects.create_superuser(username="admin", email="admin@example.com",
                                                        password="securepassword")
        self.admin_token = Token.objects.create(user=self.admin_user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token.key}")
        self.tag = BoardgameTag.objects.create(name="Family", key="family")

    def test_list_tags(self):
        response = self.client.get("/api/boardgame_tag/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_tag(self):
        response = self.client.post("/api/boardgame_tag/", {"name": "Strategy",
                                                            "key": "strategy"})
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_retrieve_tag(self):
        response = self.client.get(f"/api/boardgame_tag/{self.tag.id}/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)


class UserBoardgameViewSetTestCase(APITestCase):

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username="user", email="user@example.com",
                                             password="securepassword")
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")
        self.boardgame = baker.make(Boardgame)
        self.user_boardgame = UserBoardgame.objects.create(user=self.user, boardgame=self.boardgame,
                                                           status=None)

    def test_list_user_boardgames(self):
        response = self.client.get("/api/user_boardgame/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_user_boardgame(self):
        new_boardgame = baker.make(Boardgame)
        response = self.client.post("/api/user_boardgame/",
                                    {"user": self.user.id, "boardgame": new_boardgame.id})
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_retrieve_user_boardgame(self):
        response = self.client.get(f"/api/user_boardgame/{self.user_boardgame.id}/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
