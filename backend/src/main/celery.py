import os
import re
from celery import Celery
from celery.schedules import crontab

# Establecer el módulo de configuración de Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'main.settings')

# Crea una instancia de Celery
app = Celery('main')

# Configura Celery para que use las configuraciones de Django
app.config_from_object('django.conf:settings', namespace='CELERY')

app.conf.broker_connection_retry_on_startup = True

app.conf.task_routes = ([
    # Specific task routing
    ('my.module.tasks.my_task', {'queue': 'non_concurrent'}),

    # Glob pattern for all tasks in some module routing
    ('other.module.tasks.*', {'queue': 'non_concurrent'}),

    # Regex based routing
    (re.compile(r'.*mail.*'),   {'queue': 'non_concurrent'}),
],)

# Autodescubrir tareas definidas en archivos tasks.py de las apps
app.autodiscover_tasks()

@app.task(bind=True)
def debug_task(self):
    print(f'[DEBUG TASK] Request run OK!!!!!')

@app.on_after_configure.connect
def setup_periodic_tasks(sender, **kwargs):
    from datetime import timedelta

    from boardgame.tasks import test_celery, update_boardgame_database_task, update_boardgame_prices

    # Calls test('hello') every 10 seconds.
    sender.add_periodic_task(60.0, debug_task.s(), name='celerybeat debug task')
    # Update bgg game records
    sender.add_periodic_task(schedule=timedelta(days=10), sig=update_boardgame_database_task.s(),
                             name='update boardgame database task')
    # Update boardgame prices every day at 12 AM (24:00)
    sender.add_periodic_task(schedule=crontab(minute='0', hour='0'),
                             sig=update_boardgame_prices.s(),
                             name='update boardgame prices task')
