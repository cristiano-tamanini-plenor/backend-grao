#!/bin/sh

npm i;

# Wait for PostgreSQL to be ready and import backup if needed
echo "Waiting for PostgreSQL to be ready..."
until PGPASSWORD=$BACKEND_DATABASE_PASSWORD psql -h postgres -p 5438 -U "$BACKEND_DATABASE_USERNAME" -d "$BACKEND_DATABASE_DATABASE" -c '\q' 2>/dev/null; do
  echo "PostgreSQL is unavailable - sleeping"
  sleep 2
done

echo "PostgreSQL is ready. Checking if backup needs to be imported..."

# Check if backup file exists and import it
if [ -f "/server/infra/dev/database/backup.sql" ]; then
  echo "Importing backup.sql..."
  # Check if database is empty (only default postgres tables)
  TABLE_COUNT=$(PGPASSWORD=$BACKEND_DATABASE_PASSWORD psql -h postgres -p 5438 -U "$BACKEND_DATABASE_USERNAME" -d "$BACKEND_DATABASE_DATABASE" -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE';" 2>/dev/null | tr -d ' ')
  
  # Only restore if database appears to be empty or very minimal
  if [ -z "$TABLE_COUNT" ] || [ "$TABLE_COUNT" -lt 5 ]; then
    echo "Database appears empty or minimal (${TABLE_COUNT:-0} tables), attempting restore..."
    # Try pg_restore first (for custom format dumps)
    echo "Attempting restore using pg_restore..."
    PGPASSWORD=$BACKEND_DATABASE_PASSWORD pg_restore -h postgres -p 5438 -U "$BACKEND_DATABASE_USERNAME" -d "$BACKEND_DATABASE_DATABASE" -v --no-owner --no-acl --clean --if-exists /server/infra/dev/database/backup.sql 2>&1 || {
      # If pg_restore fails, try as SQL dump
      echo "pg_restore failed, trying as SQL dump..."
      PGPASSWORD=$BACKEND_DATABASE_PASSWORD psql -h postgres -p 5438 -U "$BACKEND_DATABASE_USERNAME" -d "$BACKEND_DATABASE_DATABASE" -f /server/infra/dev/database/backup.sql 2>&1 || echo "Import may have failed or database may already contain data"
    }
    echo "Restore attempt completed"
  else
    echo "Database already contains data (${TABLE_COUNT} tables), skipping restore. If you need to restore, clean the database first."
  fi
else
  echo "backup.sql not found, skipping import"
fi

npx ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js migration:run -d ./src/data-source.ts;
npm run start;