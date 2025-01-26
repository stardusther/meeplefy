from __future__ import absolute_import, unicode_literals
import os
import re
from celery import Celery

# Establecer el módulo de configuración de Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'main.settings')

# Crea una instancia de Celery
app = Celery('main')

# Configura Celery para que use las configuraciones de Django
app.config_from_object('django.conf:settings', namespace='CELERY')

# Autodescubrir tareas definidas en archivos tasks.py de las apps
app.autodiscover_tasks()

app.conf.task_routes = ([
    # Specific task routing
    ('my.module.tasks.my_task', {'queue': 'non_concurrent'}),

    # Glob pattern for all tasks in some module routing
    ('other.module.tasks.*', {'queue': 'non_concurrent'}),

    # Regex based routing
    (re.compile(r'.*mail.*'),   {'queue': 'non_concurrent'}),
],)

@app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}')

@app.on_after_configure.connect
def setup_periodic_tasks(sender, **kwargs):
    from boardgame.tasks import update_boardgame_database_task

    # Calls test('hello') every 10 seconds.
    sender.add_periodic_task(60.0, debug_task, name='celerybeat debug task')
    # Update bgg game records
    sender.add_periodic_task(schedule=60, sig=update_boardgame_database_task, priority=1)