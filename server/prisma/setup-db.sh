#!/usr/bin/env bash
# Creates (or fixes) the local development role and database. Run once:
#   bash server/prisma/setup-db.sh
set -euo pipefail

sudo -u postgres psql -v ON_ERROR_STOP=1 <<'SQL'
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'crud_app') THEN
    ALTER ROLE crud_app WITH LOGIN PASSWORD 'crud_app' CREATEDB;
  ELSE
    CREATE ROLE crud_app WITH LOGIN PASSWORD 'crud_app' CREATEDB;
  END IF;
END
$$;
SELECT 'CREATE DATABASE crud_app OWNER crud_app'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'crud_app')\gexec
SQL

echo "Database ready: crud_app (user crud_app)"
