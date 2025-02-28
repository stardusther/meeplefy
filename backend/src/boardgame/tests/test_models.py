from django.test import TestCase
from model_bakery import baker
# DRF imports
from rest_framework.authtoken.models import Token
# App imports
from user.models import User
from boardgame.models import Boardgame, BoardgameCategory, BoardgameTag, UserBoardgame


class BoardgameModelTestCase(TestCase):

    def setUp(self):
        self.boardgame = Boardgame.objects.create(
            name="Catan",
            type="Boardgame",
            average_rating=8.1,
            bgg_id=12345,
            thumbnail="https://example.com/thumbnail.jpg",
            image="https://example.com/image.jpg",
            min_num_players=2,
            max_num_players=4,
            min_playing_time=60,
            max_playing_time=120,
            publication_year=1995
        )

    def test_boardgame_creation(self):
        self.assertEqual(self.boardgame.name, "Catan")
        self.assertEqual(self.boardgame.type, "Boardgame")
        self.assertEqual(self.boardgame.average_rating, 8.1)
        self.assertEqual(self.boardgame.bgg_id, 12345)
        self.assertEqual(self.boardgame.min_num_players, 2)
        self.assertEqual(self.boardgame.max_num_players, 4)
        self.assertEqual(self.boardgame.min_playing_time, 60)
        self.assertEqual(self.boardgame.max_playing_time, 120)
        self.assertEqual(self.boardgame.publication_year, 1995)

    def test_boardgame_can_have_categories_and_tags(self):
        category = baker.make("boardgame.BoardgameCategory")
        tag = baker.make("boardgame.BoardgameTag")
        self.boardgame.categories.add(category)
        self.boardgame.tags.add(tag)
        self.assertEqual(self.boardgame.categories.count(), 1)
        self.assertEqual(self.boardgame.tags.count(), 1)


class UserBoardgameModelTestCase(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(email="user@example.com", password="securepassword",
                                             username='test_user')
        self.boardgame = baker.make(Boardgame)
        self.user_boardgame = UserBoardgame.objects.create(user=self.user, boardgame=self.boardgame,
                                                           status=None)

    def test_user_boardgame_creation(self):
        self.assertEqual(self.user_boardgame.user, self.user)
        self.assertEqual(self.user_boardgame.boardgame, self.boardgame)
        self.assertIsNone(self.user_boardgame.status)


class BoardgameCategoryModelTestCase(TestCase):

    def setUp(self):
        self.category = BoardgameCategory.objects.create(key="strategy", name="Strategy")

    def test_boardgame_category_creation(self):
        self.assertEqual(self.category.key, "strategy")
        self.assertEqual(self.category.name, "Strategy")


class BoardgameTagModelTestCase(TestCase):

    def setUp(self):
        self.tag = BoardgameTag.objects.create(key="family", name="Family Game")

    def test_boardgame_tag_creation(self):
        self.assertEqual(self.tag.key, "family")
        self.assertEqual(self.tag.name, "Family Game")
