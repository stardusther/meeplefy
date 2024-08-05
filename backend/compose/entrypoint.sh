#!/bin/bash

set -o nounset

# Run django migrate script and set dummy table
django_migrate() {
  echo "*** Running migrate (and answer 'yes' to all questions)"
  (yes yes || true) | python ./manage.py migrate || exit 1
}

mariadb_ready() {
  # Wait for MariaDB to start up before doing anything.
  until nc -z $DATABASE_HOST $MYSQL_PORT; do
    echo "Waiting for MariaDB"...
    sleep 1
  done
  echo "MariaDB started"
}

# Function to remove InnoDB log files
remove_innodb_logs() {
  echo "Removing InnoDB log files..."
  rm -f /var/lib/mysql/ib_logfile*
  echo "InnoDB log files removed"
}

# Remove InnoDB log files before starting MariaDB
#remove_innodb_logs

# Wait for the database to be ready before running Django
mariadb_ready
#django_migrate

exec "$@"
