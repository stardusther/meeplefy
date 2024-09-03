# Argumentos de localización y zona horaria
ARG LOCALE=es_ES.UTF-8
ARG TIMEZONE=Europe/Madrid

# Imagen base
FROM python:3.11-slim-bullseye AS compile-image

# Variables de entorno
ARG LOCALE
ARG TIMEZONE
ENV PYTHONUNBUFFERED=1
ENV TZ=$TIMEZONE
ENV PATH="/opt/venv/bin:$PATH"

# Instalación de paquetes del sistema y configuración de entorno virtual
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev \
    gettext \
    && rm -rf /var/lib/apt/lists/* \
    && python -m venv /opt/venv

# Instalación de módulos de Python
COPY src/requirements/prod-requirements.txt .
RUN pip install --upgrade pip==23.2.1 pip-tools==7.3.0 && pip-sync prod-requirements.txt && \
    rm -rf /root/.cache/pip

# Copia de la aplicación al contenedor
COPY ../../src /app/

# Copia y configuración del entrypoint
COPY ../../compose/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Exposición del puerto en el que Gunicorn servirá la aplicación
EXPOSE 8000

# Establecimiento del entrypoint y comando de inicio
ENTRYPOINT ["/entrypoint.sh"]
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "backend.wsgi:application"]
