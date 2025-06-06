# DRF imports
from rest_framework.test import APITestCase, APIClient
from rest_framework.authtoken.models import Token
from rest_framework import status
from model_bakery import baker
# App imports
from user.models import User
from boardgame.models import Boardgame, BoardgameCategory, BoardgameTag, UserBoardgame
from plays.models import Player, Play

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

    def test_get_boardgame_prices(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token.key}")
        response = self.client.get(f"/api/boardgame/{self.boardgame.id}/get_boardgame_prices/")
        self.assertIn(response.status_code, [status.HTTP_200_OK, status.HTTP_404_NOT_FOUND])
        if response.status_code == 200:
            # Assuming the response contains a list of prices
            self.assertIsInstance(response.data, list)
            if response.data:
                self.assertIn("total_price", response.data[0])

    def test_get_basic_recommendations(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token.key}")
        response = self.client.get("/api/boardgame/get_most_played_games/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data, list)
        if response.data:
            self.assertIn("name", response.data[0])

    def test_advanced_recommendations(self):
        # Auth user and token setup
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token.key}")

        # Create a boardgame with a category
        category = BoardgameCategory.objects.create(name="Strategy")
        game_user_likes = Boardgame.objects.create(name="Dominion")
        game_user_likes.categories.add(category)

        game_friend_likes = Boardgame.objects.create(name="7 Wonders")
        game_friend_likes.categories.add(category)

        # Create a play with the user to simulate most played category
        payload = {
            "boardgame": game_user_likes.id,
            "date": "2024-01-01T12:00:00",
            "players": [
                {
                    "name": self.admin_user.username,
                    "user_id": self.admin_user.id,
                    "score": 30,
                    "is_winner": True
                }
            ],
            "rounds": [],
            "wants_calendar_event": False
        }
        self.client.post("/api/play/create_full_game/", payload, format="json")

        # Create a friend and like a different game
        friend = User.objects.create_user(username="friend", email="f@f.com", password="1234")
        Player.objects.create(account_user=friend, name="friend", created_by=friend)
        UserBoardgame.objects.create(user=friend, boardgame=game_friend_likes, liked=True)

        # Now get recommendations
        res = self.client.get("/api/play/advanced_recommendations/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        # We expect the friend's liked game (not played by user) to be recommended
        recommended_names = [g["name"] for g in res.data]
        self.assertIn("7 Wonders", recommended_names)
        self.assertNotIn("Dominion", recommended_names)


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

    def test_update_user_boardgame(self):
        response = self.client.patch(f"/api/user_boardgame/{self.user_boardgame.id}/", {
            "status": "owned",
            "liked": True
        })

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user_boardgame.refresh_from_db()
        self.assertEqual(self.user_boardgame.status, "owned")
        self.assertTrue(self.user_boardgame.liked)

    # def test_remove_user_boardgames_from_library(self):
    #     # Create library and add boardgame to it
    #     library = Library.objects.create(title="My Library", user=self.user)
    #     library.boardgames.add(self.user_boardgame)
    #
    #     # Confirm boardgame is in the library
    #     response = self.client.get(f"/api/library/{library.id}/")
    #     self.assertEqual(response.status_code, status.HTTP_200_OK)
    #     self.assertIn(
    #         self.boardgame.id,
    #         [game["boardgame_data"]["id"] for game in response.data["boardgames_data"]]
    #     )
    #
    #     # Remove boardgame from the library
    #     response = self.client.post(
    #         f"/api/library/{library.id}/remove_boardgames/",
    #         {'boardgame_ids': [self.boardgame.id]},
    #         format='json'
    #     )
    #     self.assertEqual(response.status_code, status.HTTP_200_OK)
    #
    #     # Confirm it's removed
    #     response = self.client.get(f"/api/library/{library.id}/")
    #     self.assertEqual(response.status_code, status.HTTP_200_OK)
    #     self.assertNotIn(
    #         self.boardgame.id,
    #         [game["boardgame_data"]["id"] for game in response.data["boardgames_data"]]
    #     )

    def test_filter_boardgames_by_category(self):
        category = baker.make(BoardgameCategory, name="Strategy", key="strategy")
        self.boardgame.categories.add(category)

        response = self.client.get(f"/api/user_boardgame/?category={category.key}")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn(self.boardgame.id, [bg["id"] for bg in response.data.get("results", [])])


class LLMRecommendationTestCase(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="realtester", password="test123")
        self.token = Token.objects.create(user=self.user)
        self.client = APIClient()
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")

        # Create owned and liked games
        owned = Boardgame.objects.create(name="Catan", bgg_id=13)
        liked = Boardgame.objects.create(name="Azul", bgg_id=230802)

        UserBoardgame.objects.create(user=self.user, boardgame=owned, status="owned")
        UserBoardgame.objects.create(user=self.user, boardgame=liked, liked=True)

    def test_get_user_recommended_games(self):
        response = self.client.get("/api/play/get_user_recommended_games/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertIsInstance(response.data, list)

        # Print response for manual verification
        print("Recommended games:", response.data)

        for game in response.data:
            self.assertNotEqual(game["bgg_id"], 13)  # Should not include 'owned' game
            self.assertIn("name", game)
            self.assertIn("bgg_id", game)
