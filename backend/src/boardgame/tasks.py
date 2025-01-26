from celery import shared_task
from .services import BGGService

@shared_task
def populate_boardgame_database_task():
    """
    Celery task to populate the database with boardgames.
    """
    service = BGGService()
    service.populate_boardgame_database(async_task=True)


@shared_task
def update_boardgame_database_task():
    """
    Celery task to update the database's boardgames.
    """
    service = BGGService()
    service.update_boardgame_database(async_task=True)


@shared_task
def test_celery():
    return "Celery is working!"