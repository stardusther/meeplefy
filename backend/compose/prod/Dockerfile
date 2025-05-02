# Etapa base
FROM python:3.11.1-slim

ENV PYTHONUNBUFFERED=1

# Instalar paquetes de sistema necesarios
RUN apt-get update && apt-get install -y \
    build-essential \
    libmariadb-dev \
    netcat \
 && apt-get clean \
 && rm -rf /var/lib/apt/lists/*

# Crear directorio de trabajo
WORKDIR /app

# Copiar solo requirements de producción
COPY ../../src/requirements/prod-requirements.txt /app/

# Instalar pip y dependencias de producción
RUN pip install --upgrade pip==24.2 && pip install -r prod-requirements.txt

# Copiar el código fuente del backend
COPY ../../src /app/

# Copiar y dar permisos al entrypoint
COPY ../../compose/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Definir entrypoint y comando por defecto
ENTRYPOINT ["/entrypoint.sh"]
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "main.wsgi:application"]

EXPOSE 8000
