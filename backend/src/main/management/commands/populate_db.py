from django.core.management.base import BaseCommand
import logging

logger = logging.getLogger(__name__)


class Command(BaseCommand):
    help = 'Create a basic database with initial data for the boardgame app.'

    def handle(self, *args, **options):
        """
        Handle the command to create a basic database.
        """
        from boardgame.services import BGGService

        logger.info('Starting to populate database...')

        # Create an instance of BGGService
        service = BGGService()

        # Populate the boardgame database
        service.populate_boardgame_database(async_task=False)

        logger.info('Successfully populated database!')
