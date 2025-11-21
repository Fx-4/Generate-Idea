@echo off
chcp 65001 >nul
echo ========================================
echo IdeasSpark Database Setup
echo ========================================
echo.

set PGPASSWORD=12345678
set PGUSER=postgres

echo [Step 1/4] Creating database 'ideasspark'...
createdb -U postgres ideasspark 2>nul
if %errorlevel% equ 0 (
    echo [OK] Database created successfully
) else (
    echo [INFO] Database might already exist, continuing...
)
echo.

echo [Step 2/4] Creating tables from schema.sql...
psql -U postgres -d ideasspark -f server\database\schema.sql
if %errorlevel% equ 0 (
    echo [OK] Tables created successfully
) else (
    echo [ERROR] Failed to create tables
    pause
    exit /b 1
)
echo.

echo [Step 3/4] Loading 55+ project ideas from seed.sql...
psql -U postgres -d ideasspark -f server\database\seed.sql
if %errorlevel% equ 0 (
    echo [OK] Data seeded successfully
) else (
    echo [ERROR] Failed to seed data
    pause
    exit /b 1
)
echo.

echo [Step 4/4] Verifying database...
psql -U postgres -d ideasspark -c "SELECT COUNT(*) as total_projects FROM projects;"
echo.

echo ========================================
echo [SUCCESS] Database setup completed!
echo ========================================
echo.
echo Next steps:
echo 1. Run backend: cd server and go run main.go
echo 2. Run frontend: cd client and npm install and npm run dev
echo.
pause
