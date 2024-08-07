FROM python:3.11.1

ENV PYTHONUNBUFFERED=1

# Install Debian packages
RUN apt update && apt install -y \
    gettext \
    netcat

# Set the workdir
WORKDIR /app

# Install pip-tools
RUN pip install pip-tools

# Copy requirements.txt
COPY ../../src/requirements/* /app/

# Install dependencies
RUN pip install --upgrade pip==24.2 pip-tools==7.3.0 && pip-sync dev-requirements.txt

# Copy the app in the container
COPY ../../src /app/

# Copy the entrypoint
COPY ../../compose/entrypoint.sh /entrypoint.sh

# Give the entrypoint execution permissions
RUN chmod +x /entrypoint.sh

# Expose django port
EXPOSE 8000

# Set the entrypoint
ENTRYPOINT ["/entrypoint.sh"]

# Run the server
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
