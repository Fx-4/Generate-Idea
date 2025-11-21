@echo off
REM Run all database migrations for IdeasSpark
echo ========================================
echo Running IdeasSpark Database Migrations
echo ========================================
echo.

REM Check if database name is provided
set DB_NAME=ideasspark
if not "%1"=="" set DB_NAME=%1

echo Target database: %DB_NAME%
echo.

REM Run base schema
echo [1/5] Running base schema...
psql %DB_NAME% < server\database\schema.sql
if errorlevel 1 (
    echo ERROR: Failed to run base schema
    exit /b 1
)
echo ✓ Base schema completed
echo.

REM Run migrations in order
echo [2/5] Running migration 001: Add AI generated field...
psql %DB_NAME% < server\database\migrations\001_add_ai_generated_field.sql
if errorlevel 1 (
    echo ERROR: Failed to run migration 001
    exit /b 1
)
echo ✓ Migration 001 completed
echo.

echo [3/5] Running migration 002: Rename password field...
psql %DB_NAME% < server\database\migrations\002_rename_password_to_password_hash.sql
if errorlevel 1 (
    echo ERROR: Failed to run migration 002
    exit /b 1
)
echo ✓ Migration 002 completed
echo.

echo [4/5] Running migration 003: Add ratings system...
psql %DB_NAME% < server\database\migrations\003_add_ratings_system.sql
if errorlevel 1 (
    echo ERROR: Failed to run migration 003
    exit /b 1
)
echo ✓ Migration 003 completed
echo.

echo [5/5] Running migration 005: Add comments system...
psql %DB_NAME% < server\database\migrations\005_comments.sql
if errorlevel 1 (
    echo ERROR: Failed to run migration 005
    exit /b 1
)
echo ✓ Migration 005 completed
echo.

echo ========================================
echo All migrations completed successfully!
echo ========================================
echo.
echo Next step: Run seed data
echo   psql %DB_NAME% ^< server\database\seed.sql
echo.
