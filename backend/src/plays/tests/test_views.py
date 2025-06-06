# tests/test_play_views.py

from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from django.contrib.auth import get_user_model
from plays.models import Player, Play, PlayerScore, Round, RoundScore
from boardgame.models import Boardgame, UserBoardgame, BoardgameCategory, UserBoardgame

User = get_user_model()


class PlayViewTestCase(APITestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="playuser@example.com",
            password="securepassword",
            username="playuser"
        )
        self.client.force_authenticate(user=self.user)

        self.boardgame = Boardgame.objects.create(name="Catan", publication_year=2000)
        self.player1 = Player.objects.create(name="Ana", created_by=self.user,
                                             account_user=self.user)
        self.player2 = Player.objects.create(name="Luis", created_by=self.user)

        self.payload = {
            "boardgame": self.boardgame.id,
            "date": "2025-05-20T18:00:00",
            "rounds": 2,
            "players": [
                {"player": self.player1.id, "scores": [10, 20]},
                {"player": self.player2.id, "scores": [5, 15]}
            ]
        }

    def test_create_full_game(self):
        res = self.client.post("/api/play/create_full_game/", self.payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn("id", res.data)

    def test_update_full_game(self):
        create_res = self.client.post("/api/play/create_full_game/", self.payload, format="json")
        play_id = create_res.data["id"]
        update_payload = self.payload.copy()
        update_payload["players"][0]["scores"] = [15, 25]
        update_payload["date"] = "2025-05-22T19:00:00"

        res = self.client.patch(f"/api/play/{play_id}/update_full_game/", update_payload,
                                format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_delete_game(self):
        create_res = self.client.post("/api/play/create_full_game/", self.payload, format="json")
        play_id = create_res.data["id"]

        res = self.client.delete(f"/api/play/{play_id}/")
        self.assertEqual(res.status_code, status.HTTP_204_NO_CONTENT)

    def test_get_games_played(self):
        self.client.post("/api/play/create_full_game/", self.payload, format="json")
        res = self.client.get("/api/play/get_games_played/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data, 1)

    def test_get_games_won(self):
        self.client.post("/api/play/create_full_game/", self.payload, format="json")
        res = self.client.get("/api/play/get_games_won/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data, 1)

    def test_get_best_score(self):
        self.client.post("/api/play/create_full_game/", self.payload, format="json")
        res = self.client.get("/api/play/get_best_score/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data, 30)

    def test_get_plays_per_month(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token.key}")

        payload = {
            "boardgame": self.boardgame.id,
            "date": "2024-03-15T18:00:00",
            "players": [
                {
                    "name": self.admin_user.username,
                    "user_id": self.admin_user.id,
                    "score": 20,
                    "is_winner": True
                }
            ],
            "rounds": [],
            "wants_calendar_event": False
        }
        self.client.post("/api/play/create_full_game/", payload, format="json")

        res = self.client.get("/api/play/get_plays_per_month/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(res.data), 1)
        self.assertIn("month", res.data[0])
        self.assertIn("count", res.data[0])

    def test_get_most_played_with(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token.key}")

        # Create a friend and their Player profile
        friend = User.objects.create_user(username="friend", email="f@f.com", password="1234")
        friend_player = Player.objects.create(account_user=friend, name="Friend", created_by=friend)

        # Create play with both admin and friend
        payload = {
            "boardgame": self.boardgame.id,
            "date": "2024-04-01T18:00:00",
            "players": [
                {
                    "name": self.admin_user.username,
                    "user_id": self.admin_user.id,
                    "score": 20,
                    "is_winner": False
                },
                {
                    "name": "Friend",
                    "user_id": friend.id,
                    "score": 30,
                    "is_winner": True
                }
            ],
            "rounds": [],
            "wants_calendar_event": False
        }
        self.client.post("/api/play/create_full_game/", payload, format="json")

        res = self.client.get("/api/play/get_most_played_with/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(res.data), 1)
        self.assertEqual(res.data[0]["player_name"], "Friend")
        self.assertEqual(res.data[0]["times_played"], 1)

    def test_get_win_rate(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token.key}")

        payload = {
            "boardgame": self.boardgame.id,
            "date": "2024-01-01T12:00:00",
            "players": [
                {
                    "name": self.admin_user.username,
                    "user_id": self.admin_user.id,
                    "score": 10,
                    "is_winner": True
                }
            ],
            "rounds": [],
            "wants_calendar_event": False
        }
        self.client.post("/api/play/create_full_game/", payload, format="json")

        res = self.client.get("/api/play/get_win_rate/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["win_rate"], 100.0)


class PlayerViewSetTestCase(APITestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(email="admin@example.com", password="adminpass",
                                                   username='admin')
        self.client.force_authenticate(user=self.admin)

    def test_create_player(self):
        res = self.client.post("/api/player/", {
            "name": "Jugador Test",
            "is_main_user": True,
            "user": self.admin.id
        })
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

    def test_list_players(self):
        Player.objects.create(name="Ana", created_by=self.admin)
        res = self.client.get("/api/player/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(res.data), 1)


class PlayerScoreViewSetTestCase(APITestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(email="admin@example.com", password="adminpass",
                                                   username='admin')
        self.client.force_authenticate(user=self.admin)

        self.boardgame = Boardgame.objects.create(name="Terraforming Mars", publication_year=2016)
        self.player = Player.objects.create(name="Clara", created_by=self.admin)
        self.play = Play.objects.create(user=self.admin, boardgame=self.boardgame,
                                        date="2025-06-01T18:00:00")

    def test_create_player_score(self):
        res = self.client.post("/api/player_score/", {
            "play": self.play.id,
            "player": self.player.id,
            "total_score": 47
        })
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

    def test_list_scores(self):
        PlayerScore.objects.create(play=self.play, player=self.player, total_score=30)
        res = self.client.get("/api/player_score/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)


class RoundViewSetTestCase(APITestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(email="admin@example.com", password="adminpass",
                                                   username='admin')
        self.client.force_authenticate(user=self.admin)

        self.boardgame = Boardgame.objects.create(name="7 Wonders", publication_year=2010)
        self.play = Play.objects.create(user=self.admin, boardgame=self.boardgame,
                                        date="2025-06-01T18:00:00")

    def test_create_round(self):
        res = self.client.post("/api/round/", {
            "play": self.play.id,
            "round_number": 1
        })
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

    def test_list_rounds(self):
        Round.objects.create(play=self.play, round_number=1)
        res = self.client.get("/api/round/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)


class RoundScoreViewSetTestCase(APITestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(email="admin@example.com", password="adminpass",
                                                   username='admin')
        self.client.force_authenticate(user=self.admin)

        self.boardgame = Boardgame.objects.create(name="Azul", publication_year=2017)
        self.player = Player.objects.create(name="Carlos", created_by=self.admin)
        self.play = Play.objects.create(user=self.admin, boardgame=self.boardgame,
                                        date="2025-06-01T18:00:00")
        self.pscore = PlayerScore.objects.create(play=self.play, player=self.player, total_score=0)
        self.round = Round.objects.create(play=self.play, round_number=1)

    def test_create_round_score(self):
        res = self.client.post("/api/round_score/", {
            "round": self.round.id,
            "player_score": self.pscore.id,
            "score": 8
        })
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

    def test_list_round_scores(self):
        RoundScore.objects.create(round=self.round, player_score=self.pscore, score=10)
        res = self.client.get("/api/round_score/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
