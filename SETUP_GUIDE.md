# Quick Setup Guide for IdeasSpark 🚀

Follow these steps to get IdeasSpark running on your local machine in under 10 minutes!

## Step-by-Step Setup

### 1️⃣ Install Prerequisites

Make sure you have these installed:
- [ ] Node.js v18+ → [Download](https://nodejs.org/)
- [ ] Go v1.21+ → [Download](https://go.dev/dl/)
- [ ] PostgreSQL v14+ → [Download](https://www.postgresql.org/download/)

Check versions:
```bash
node --version  # Should be v18+
go version     # Should be 1.21+
psql --version # Should be 14+
```

### 2️⃣ Setup Database (5 minutes)

```bash
# 1. Create database
createdb ideasspark

# 2. Navigate to project
cd randomize-idea

# 3. Create tables
psql ideasspark < server/database/schema.sql

# 4. Load 55+ curated project ideas
psql ideasspark < server/database/seed.sql

# 5. Verify (should show 55 rows)
psql ideasspark -c "SELECT COUNT(*) FROM projects;"
```

**Troubleshooting:**
- If `createdb` doesn't work, make sure PostgreSQL is in your PATH
- On Windows, you might need to use the full path to psql.exe
- Default PostgreSQL user is usually `postgres` with password `postgres`

### 3️⃣ Setup Backend (2 minutes)

```bash
cd server

# 1. Copy environment file
cp .env.example .env

# 2. Edit .env (open in your favorite editor)
# Update this line with your PostgreSQL credentials:
# DATABASE_URL=postgres://YOUR_USER:YOUR_PASSWORD@localhost:5432/ideasspark?sslmode=disable

# Example for default PostgreSQL setup:
# DATABASE_URL=postgres://postgres:postgres@localhost:5432/ideasspark?sslmode=disable

# 3. Download Go dependencies (might take a minute)
go mod download

# 4. Start the server!
go run main.go
```

You should see:
```
Database connected successfully!
Server starting on port 8080...
```

✅ Keep this terminal open!

### 4️⃣ Setup Frontend (2 minutes)

**Open a NEW terminal window:**

```bash
cd client

# 1. Install dependencies (might take 1-2 minutes)
npm install

# 2. Copy environment file
cp .env.example .env

# 3. No need to edit .env (default is correct)

# 4. Start the dev server!
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### 5️⃣ Open in Browser! 🎉

1. Open your browser
2. Go to: **http://localhost:5173**
3. Click **"Get Random Idea"** button
4. Enjoy your curated project ideas!

## Common Issues & Solutions

### ❌ "Database connection failed"

**Solution:**
1. Make sure PostgreSQL is running
2. Check your DATABASE_URL in `server/.env`
3. Verify username/password/database name

Test connection:
```bash
psql ideasspark -c "SELECT 1;"
```

### ❌ "Failed to fetch project" error in browser

**Solution:**
1. Check backend is running (terminal should show "Server starting...")
2. Go to http://localhost:8080/api/health in browser
3. Should see: `{"status":"ok","message":"IdeasSpark API is running"}`
4. If not, restart the backend server

### ❌ "go: command not found"

**Solution:**
1. Install Go from https://go.dev/dl/
2. Add Go to your PATH
3. Restart your terminal

### ❌ "npm: command not found"

**Solution:**
1. Install Node.js from https://nodejs.org/
2. Restart your terminal

### ❌ Port 8080 already in use

**Solution:**
1. Change PORT in `server/.env` to `8081`
2. Update `VITE_API_URL` in `client/.env` to `http://localhost:8081/api`
3. Restart both servers

### ❌ Frontend shows blank page

**Solution:**
1. Open browser console (F12)
2. Check for errors
3. Make sure backend is running
4. Clear browser cache and refresh

## Quick Test Checklist ✅

After setup, verify everything works:

- [ ] Backend health check: http://localhost:8080/api/health
- [ ] Frontend loads: http://localhost:5173
- [ ] Can click "Get Random Idea" button
- [ ] Project card appears with data
- [ ] Can open "Filters" and select category
- [ ] Filtering works (try "Web Development")

## Next Steps

1. **Explore the code:**
   - Frontend: `client/src/App.tsx` - Main React app
   - Backend: `server/handlers/projects.go` - API logic
   - Database: `server/database/seed.sql` - 55+ project ideas

2. **Customize:**
   - Add your own project ideas to `seed.sql`
   - Modify UI colors in `client/tailwind.config.js`
   - Add new API endpoints in `server/routes/routes.go`

3. **Learn:**
   - Check out the full README.md for API documentation
   - Explore the tech stack and best practices used
   - Try implementing Phase 2 features (auth, voting, AI)

## Need Help?

- Read the full [README.md](README.md)
- Check the [API Documentation](#) section
- Open an issue on GitHub

---

**Happy coding! 🚀**

Built with ♥ for developers who never want to run out of ideas
