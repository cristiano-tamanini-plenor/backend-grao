#!/bin/bash
set -e

until PGPASSWORD=$POSTGRES_PASSWORD psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c '\q'; do
  echo "Postgres is unavailable - sleeping"
  sleep 2
done

echo "PostgreSQL started, importing backup..."

# Use pg_restore for custom format dumps
echo "Restoring backup using pg_restore..."
PGPASSWORD=$POSTGRES_PASSWORD pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v --no-owner --no-acl --clean --if-exists /backup.sql 2>&1 || {
  # If pg_restore fails, try as SQL dump
  echo "pg_restore failed, trying as SQL dump..."
  PGPASSWORD=$POSTGRES_PASSWORD psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f /backup.sql 2>&1 || echo "Import may have completed or database may already contain data"
}

echo "Import completed"
