#!/bin/bash
# Run all database migrations for IdeasSpark (Linux/Mac)

echo "========================================"
echo "Running IdeasSpark Database Migrations"
echo "========================================"
echo ""

# Check if database name is provided
DB_NAME=${1:-ideasspark}

echo "Target database: $DB_NAME"
echo ""

# Run base schema
echo "[1/5] Running base schema..."
psql $DB_NAME < server/database/schema.sql
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to run base schema"
    exit 1
fi
echo "✓ Base schema completed"
echo ""

# Run migrations in order
echo "[2/5] Running migration 001: Add AI generated field..."
psql $DB_NAME < server/database/migrations/001_add_ai_generated_field.sql
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to run migration 001"
    exit 1
fi
echo "✓ Migration 001 completed"
echo ""

echo "[3/5] Running migration 002: Rename password field..."
psql $DB_NAME < server/database/migrations/002_rename_password_to_password_hash.sql
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to run migration 002"
    exit 1
fi
echo "✓ Migration 002 completed"
echo ""

echo "[4/5] Running migration 003: Add ratings system..."
psql $DB_NAME < server/database/migrations/003_add_ratings_system.sql
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to run migration 003"
    exit 1
fi
echo "✓ Migration 003 completed"
echo ""

echo "[5/5] Running migration 005: Add comments system..."
psql $DB_NAME < server/database/migrations/005_comments.sql
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to run migration 005"
    exit 1
fi
echo "✓ Migration 005 completed"
echo ""

echo "========================================"
echo "All migrations completed successfully!"
echo "========================================"
echo ""
echo "Next step: Run seed data"
echo "  psql $DB_NAME < server/database/seed.sql"
echo ""
