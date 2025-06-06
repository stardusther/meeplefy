# Django imports
from django.test import TestCase
from model_bakery import baker
# DRF imports
from rest_framework.authtoken.models import Token
# App imports
from user.models import User
from boardgame.models import UserBoardgame, Boardgame
from library.models import Library

class LibraryModelTestCase(TestCase):

    def setUp(self):
        self.user = baker.make(User, email="libraryuser@example.com",
                                             password="securepassword",
                                             username="libraryuser@example.com")
        player = baker.make('plays.Player', created_by=self.user, name="Test Player")
        self.user_boardgame = baker.make(UserBoardgame)
        self.boardgame = baker.make(Boardgame)
        self.library = Library.objects.create(title="My Library", user=self.user)
        self.library.boardgames.add(self.user_boardgame)

    def test_library_creation(self):
        self.assertEqual(self.library.title, "My Library")
        self.assertEqual(self.library.user, self.user)

    def test_library_can_have_multiple_boardgames(self):
        new_boardgame = baker.make(UserBoardgame, boardgame=self.boardgame)
        print('NEW BOARDGAME:', new_boardgame)
        self.library.boardgames.add(new_boardgame)
        self.assertEqual(self.library.boardgames.count(), 2)

    def test_user_can_have_multiple_libraries(self):
        new_library = Library.objects.create(title="Second Library", user=self.user)
        self.assertEqual(Library.objects.filter(user=self.user).count(), 2)
