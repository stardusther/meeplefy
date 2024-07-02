#!/bin/bash

# Wait for the database to be ready before running the Django migrations
echo "Waiting for MariaDB..."

while ! nc -z $DATABASE_HOST 3306; do
  sleep 0.1
done

echo "MariaDB started"

exec "$@"
