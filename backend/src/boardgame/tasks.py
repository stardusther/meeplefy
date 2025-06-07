from main.celery import app

import logging

logger = logging.getLogger(__name__)


@app.task(bind=True)
def populate_boardgame_database_task():
    """
    Celery task to populate the database with boardgames.
    """
    from .services import BGGService

    service = BGGService()
    service.populate_boardgame_database(async_task=True)


@app.task(bind=True)
def update_boardgame_database_task(self, *args, **kwargs):
    """
    Celery task to update the database's boardgames.
    """
    from .services import BGGService

    logger.info('Updating boardgame database...')
    service = BGGService()
    service.update_boardgame_database(async_task=True)
    logger.info('Boardgame database updated.')


@app.task(bind=True)
def update_boardgame_prices(self, *args, **kwargs):
    """
    Celery task to update the database's boardgames.
    """
    from .utils import get_prices
    from .models import Boardgame

    logger.info('Updating boardgame prices...')
    for boardgame in Boardgame.objects.all():
        try:
            get_prices(boardgame)
        except Exception as e:
            logger.error(f'Error updating prices for boardgame {boardgame.id}: {e}')
            continue
    logger.info('Boardgame prices updated.')

@app.task(bind=True)
def test_celery(self, *args, **kwargs):
    return "Celery is working!"