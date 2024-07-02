#!/bin/bash

# Esperar a que MariaDB esté disponible
echo "Waiting for MariaDB..."

while ! nc -z $DATABASE_HOST 3306; do
  sleep 0.1
done

echo "MariaDB started"

# Ejecutar cualquier comando pasado al contenedor (por ejemplo, runserver)
exec "$@"
