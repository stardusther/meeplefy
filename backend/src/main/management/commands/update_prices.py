from django.core.management.base import BaseCommand
import logging

logger = logging.getLogger(__name__)


class Command(BaseCommand):
    help = 'Create a basic database with initial data for the boardgame app.'

    def handle(self, *args, **options):
        """
        Handle the command to create a basic database.
        """
        from boardgame.tasks import update_boardgame_prices

        logger.info('Starting to populate boardgame prices...')

        # Get all boardgames and get their prices
        update_boardgame_prices()

        logger.info('Successfully populated boardgame prices!')
