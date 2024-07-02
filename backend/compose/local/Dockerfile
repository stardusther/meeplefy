FROM python:3.11.1

ENV PYTHONUNBUFFERED=1

RUN apt update && apt install -y \
    gettext \
    netcat

WORKDIR /app

# Copy requirements.txt
COPY ../../src/requirements.txt /app/

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy the app in the container
COPY ../../src /app/

# Copiar el script de entrypoint
COPY ../../compose/entrypoint.sh /entrypoint.sh

# Asegurarse de que el script de entrypoint tenga permisos de ejecución
RUN chmod +x /entrypoint.sh

# Expose django port
EXPOSE 8000

# Set the entrypoint
ENTRYPOINT ["/entrypoint.sh"]

# Comando para correr el servidor de desarrollo de Django
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
