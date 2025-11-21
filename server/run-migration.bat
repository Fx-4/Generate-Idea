@echo off
echo Running rating system migration...
psql -h localhost -p 5432 -U postgres -d ideasspark -f "database\migrations\003_add_ratings_system.sql"
echo.
echo Migration completed!
pause
