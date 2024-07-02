FROM python:3.11.1

ENV PYTHONUNBUFFERED=1

WORKDIR /app

COPY ../../src/requirements.txt /app/

# Instala las dependencias
RUN pip install --no-cache-dir -r requirements.txt

# Copia el código del proyecto en el contenedor
COPY ../../src /app/

# Exponer el puerto en el que correrá la aplicación Django
EXPOSE 8000

# Comando para correr el servidor de desarrollo de Django
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]