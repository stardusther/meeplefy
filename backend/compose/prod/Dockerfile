# Argumentos de localización y zona horaria
ARG LOCALE=es_ES.UTF-8
ARG TIMEZONE=Europe/Madrid

# Imagen base de Python 3.11 slim
FROM python:3.11-slim-bullseye AS compile-image

# Variables de entorno
ENV PYTHONUNBUFFERED=1
ENV TZ=$TIMEZONE
ENV PATH="/opt/venv/bin:$PATH"
ARG LOCALE
ARG TIMEZONE

# Instalación de paquetes del sistema necesarios y configuración del entorno virtual
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev \
    gettext \
    libmariadb-dev \
    build-essential \
    default-libmysqlclient-dev \
    netcat \
    locales \
    && echo "$LOCALE UTF-8" > /etc/locale.gen \
    && locale-gen \
    && rm -rf /var/lib/apt/lists/* \
    && python -m venv /opt/venv

# Actualización de pip y pip-tools
RUN pip install --upgrade pip==23.2.1 pip-tools==7.3.0

# Copia de los archivos de dependencias (prod-requirements.txt)
COPY src/requirements/prod-requirements.txt /app/requirements/prod-requirements.txt

# Instalación de dependencias en el entorno virtual
RUN pip-sync /app/requirements/prod-requirements.txt && rm -rf /root/.cache/pip

# Copia del código fuente al contenedor
COPY src /app/

# Copia del entrypoint
COPY compose/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Definir el directorio de trabajo
WORKDIR /app

# Exposición del puerto
EXPOSE 8000

# Establecimiento del entrypoint y comando por defecto
ENTRYPOINT ["/entrypoint.sh"]
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "main.wsgi:application"]
