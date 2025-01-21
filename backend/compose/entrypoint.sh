#!/bin/bash

set -o nounset

# Run django migrate script and set dummy table
django_migrate() {
  echo "*** Running migrate (and answer 'yes' to all questions)"
  (yes yes || true) | python ./manage.py migrate || exit 1
}

mariadb_ready() {
  # Wait for MariaDB to start up before doing anything.
  local max_retries=30  # Máximo número de intentos
  local count=0
  until nc -z $DATABASE_HOST $MYSQL_PORT; do
    count=$((count+1))
    if [ $count -ge $max_retries ]; then
      echo "MariaDB did not start within the expected time. Exiting."
      exit 1
    fi
    echo "Waiting for MariaDB ($count/$max_retries)..."
    sleep 2  # Añadir un pequeño retraso entre intentos
  done
  echo "MariaDB started"
}

# Prepare and run celery
start_celery() {
  echo "Starting Celery: $1"
  if [ "$1" = "worker" ]; then
    celery -A main worker --loglevel=info --concurrency=4
  elif [ "$1" = "beat" ]; then
    celery -A main beat --loglevel=info
  else
    echo "Invalid Celery command"
    exit 1
  fi
}

# Function to remove InnoDB log files
remove_innodb_logs() {
  echo "Removing InnoDB log files..."
  rm -f /var/lib/mysql/ib_logfile*
  echo "InnoDB log files removed"
}

# Uncomment if you need to remove InnoDB logs
#remove_innodb_logs

# Wait for the database to be ready before running Django
mariadb_ready

# Run Django migrations
django_migrate

# Execute the command passed to the container
case "$1" in
  celery-worker)
    shift
    start_celery worker "$@"
    ;;
  celery-beat)
    shift
    start_celery beat "$@"
    ;;
  *)
    exec "$@"
    ;;
esac