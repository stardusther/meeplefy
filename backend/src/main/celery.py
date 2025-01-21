from __future__ import absolute_import, unicode_literals
import os
from celery import Celery

# Establecer el módulo de configuración de Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'main.settings')

# Crea una instancia de Celery
app = Celery('main')

# Configura Celery para que use las configuraciones de Django
app.config_from_object('django.conf:settings', namespace='CELERY')

# Autodescubrir tareas definidas en archivos tasks.py de las apps
app.autodiscover_tasks()

@app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}')
