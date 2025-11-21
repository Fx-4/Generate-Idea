@echo off
set PGPASSWORD=12345678
psql -U postgres -d ideasspark -f "database\migrations\005_comments.sql"
echo Migration completed!
pause
