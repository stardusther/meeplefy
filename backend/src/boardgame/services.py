import logging

from boardgamegeek import BGGClient
from django.conf import settings

from . import choices as boardgame_choices
from . import models as boardgame_models

bgg = BGGClient(access_token=settings.BGG_ACCESS_TOKEN or None)
logger = logging.getLogger(__name__)


class BGGService:
    """
    Service to interact with the BoardGameGeek API and manage boardgames in the database.
    """

    def get_type(self, bgg_game):
        """
        Determines the type of the boardgame based on its attributes.

        Args:
            bgg_game (BGGGame): The game data retrieved from the BGG API.

        Returns:
            str: The corresponding game type key in the system.
        """
        if bgg_game.expands:
            return boardgame_choices.TYPE_EXPANSION_KEY
        return boardgame_choices.TYPE_BOARDGAME_KEY

    def get_or_create_game(self, bgg_id):
        """
        Retrieves a boardgame from the database or creates it if it does not exist.
        Fetches data from the BGG API if the game is not found locally.

        Args:
            bgg_id (int): The BGG ID of the game.

        Returns:
            Boardgame: The boardgame instance, either retrieved or newly created.
        """
        print('#' * 50)

        print('Trying to get bgg id', bgg_id)
        game = boardgame_models.Boardgame.objects.filter(bgg_id=bgg_id).first()
        print('GAME FOUND', game)
        if game:
            print('Inside IF')
            return game

        # Fetch data from BGG API
        try:
            bgg_game = bgg.game(game_id=bgg_id)
            print('BGG GAME FOUND', bgg_game)
            if not bgg_game:
                logger.error(f"Game with bgg_id {bgg_id} not found in BGG API.")
                return None
        except Exception as e:
            logger.error(f"Error fetching game with bgg_id {bgg_id}: {e}")
            return None

        try:
            print('CREATING GAME with data from BGG API:', bgg_game.__dict__)
            # Create or update the game from the database
            game, created = boardgame_models.Boardgame.objects.update_or_create(
                bgg_id=bgg_game.id,  # Lookup field
                defaults={
                    'name': bgg_game.name,
                    'description': bgg_game.description,
                    'image': bgg_game.image,
                    'type': self.get_type(bgg_game),
                    'thumbnail': bgg_game.thumbnail,
                    'average_rating': bgg_game.stats.get("average"),
                    'min_num_players': bgg_game.minplayers,
                    'max_num_players': bgg_game.maxplayers,
                    'min_playing_time': bgg_game.minplaytime,
                    'max_playing_time': bgg_game.maxplaytime,
                    'publication_year': bgg_game.yearpublished
                }
            )
            print('GAME CREATED', game, 'CREATED?', created)
            # Assign categories
            if bgg_game.categories:
                game.categories.set(self.get_or_create_game_categories(bgg_game.categories))

            # Assign tags
            if bgg_game.mechanics:
                game.tags.set(self.get_or_create_game_tags(bgg_game.mechanics))

        except Exception as err:
            logger.error('Something went wrong while creating game: ', err)
            game = None

        return game

    def get_or_create_game_categories(self, categories):
        """
        Retrieves or creates game categories in the database.

        Args:
            categories (list[str]): List of category names.

        Returns:
            list[BoardgameCategory]: List of category instances.
        """
        result = []
        for category in categories:
            cat, _ = boardgame_models.BoardgameCategory.objects.get_or_create(name=category)
            result.append(cat)
        return result

    def get_or_create_game_tags(self, tags):
        """
        Retrieves or creates game tags in the database.

        Args:
            tags (list[str]): List of tag names.

        Returns:
            list[BoardgameTag]: List of tag instances.
        """
        result = []
        for tag in tags:
            print('Trying to get tag', tag)
            tag, _ = boardgame_models.BoardgameTag.objects.get_or_create(name=tag)
            print('TAG FOUND', tag)
            result.append(tag)
        return result

    def get_most_played(self):
        """
        Retrieves the most played boardgames from the BGG API.

        Returns:
            list[Boardgame]: List of boardgames either retrieved or created locally.
        """
        try:
            hot_games = bgg.hot_items('boardgame')
            return [self.get_or_create_game(game.id) for game in hot_games]
        except Exception as e:
            # BGG requires an access token; without one (or if BGG is down) use local data.
            logger.warning('BGG hot items unavailable (%s); using local most played games', e)
            return self.get_local_most_played()

    @staticmethod
    def get_local_most_played(limit=50):
        """
        Most played boardgames in Meeplefy, topped up with the best rated ones.
        """
        from django.db.models import Count

        played = list(
            boardgame_models.Boardgame.objects
            .annotate(num_plays=Count('plays'))
            .filter(num_plays__gt=0)
            .order_by('-num_plays')[:limit]
        )
        if len(played) < limit:
            played += list(
                boardgame_models.Boardgame.objects
                .filter(type=boardgame_choices.TYPE_BOARDGAME_KEY)
                .exclude(id__in=[g.id for g in played])
                .exclude(average_rating__isnull=True)
                .order_by('-average_rating')[:limit - len(played)]
            )
        return played

    @staticmethod
    def search_bgg(boardgame_name: str):
        """
        Searches the BGG API for a boardgame by name.

        Args:
            boardgame_name (str): The name of the boardgame to search for.

        Returns:
            list[BGGSearchResult]: List of search results from the BGG API.
        """
        return bgg.search(boardgame_name, exact=False)

    def populate_boardgame_database(self, async_task=False):
        """
        Populates the boardgame database with data from a CSV file.

        Reads a CSV file in chunks and creates or updates boardgames in the database
        by retrieving data from the BGG API.

        Args:
            async_task (bool): Whether to execute the task asynchronously using Celery.

        Raises:
            FileNotFoundError: If the CSV file does not exist.
        """
        import os
        from django.conf import settings
        import pandas as pd

        if async_task:
            from .tasks import populate_boardgame_database_task
            populate_boardgame_database_task.delay()
            return

        # Limit for number of rows read
        chunksize = 500

        # Read CSV
        csv_path = os.path.join(settings.BASE_DIR, 'boardgame', 'excels', 'boardgames_ranks.csv')
        file = pd.read_csv(csv_path, usecols=[0], chunksize=chunksize, encoding='utf-8')

        # Process the file
        for chunk in file:
            game_ids = chunk.iloc[:, 0].tolist()  # Obtain game IDs from the chunk
            for game_id in game_ids:
                self.get_or_create_game(game_id)

    def update_boardgame_database(self, async_task=False):
        """
        Updates the boardgame database with new or updated data from BGG.
        """
        from .models import Boardgame
        logger.info('Updating BG Database...')
        if async_task:
            from .tasks import update_boardgame_database_task
            update_boardgame_database_task.delay()
            return

        for boardgame in Boardgame.objects.all():
            bgg_game = None
            try:
                logger.debug(f"Updating boardgame: {boardgame.name} (ID: {boardgame.bgg_id})")

                # Fetch data from the BGG API
                if boardgame.bgg_id:
                    bgg_game = bgg.game(game_id=boardgame.bgg_id)
                print('BGG GAME SEARCHING FOR: ', boardgame.name, ' FOUND ---->', bgg_game)
                if not bgg_game:
                    logger.debug(f"Game with BGG ID {boardgame.bgg_id} not found in BGG API.")
                else:
                    # Update the fields
                    boardgame.name = bgg_game.name
                    boardgame.description = bgg_game.description
                    boardgame.image = bgg_game.image
                    boardgame.thumbnail = bgg_game.thumbnail
                    boardgame.average_rating = bgg_game.stats.get("average")
                    boardgame.min_num_players = bgg_game.minplayers
                    boardgame.max_num_players = bgg_game.maxplayers
                    boardgame.min_playing_time = bgg_game.minplaytime
                    boardgame.max_playing_time = bgg_game.maxplaytime
                    boardgame.publication_year = bgg_game.yearpublished
                    boardgame.type = self.get_type(bgg_game)

                    # Update categories if they exist
                    if bgg_game.categories:
                        boardgame.categories.set(
                            self.get_or_create_game_categories(bgg_game.categories))

                    if bgg_game.mechanics:
                        boardgame.tags.set(
                            self.get_or_create_game_tags(bgg_game.mechanics))

                    # Save the updated boardgame
                    boardgame.save()
                    logger.debug(
                        f"Boardgame {boardgame.name} (ID: {boardgame.bgg_id}) updated successfully.")

            except Exception as e:
                logger.error(
                    f"Error updating boardgame {boardgame.name} (ID: {boardgame.bgg_id}): {e}")

