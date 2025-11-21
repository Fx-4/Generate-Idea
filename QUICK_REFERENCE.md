# Quick Reference Guide 📚

## Project Structure
```
randomize-idea/
├── client/          → React frontend
├── server/          → Go backend
├── README.md        → Full documentation
├── SETUP_GUIDE.md   → Step-by-step setup
└── PROJECT_SUMMARY.md → What we built
```

## Common Commands

### Development

```bash
# Start Backend (in server/)
go run main.go

# Start Frontend (in client/)
npm run dev

# Build Frontend
npm run build

# Build Backend
go build -o ideasspark-api
```

### Database

```bash
# Create database
createdb ideasspark

# Run schema
psql ideasspark < server/database/schema.sql

# Load seed data
psql ideasspark < server/database/seed.sql

# Connect to database
psql ideasspark

# Check project count
psql ideasspark -c "SELECT COUNT(*) FROM projects;"

# View all categories
psql ideasspark -c "SELECT DISTINCT category FROM projects;"
```

### Go Module Management

```bash
# Download dependencies
go mod download

# Tidy dependencies
go mod tidy

# Add a new dependency
go get github.com/some/package
```

### NPM Commands

```bash
# Install dependencies
npm install

# Add new package
npm install package-name

# Dev dependencies
npm install -D package-name

# Update packages
npm update
```

## API Endpoints Reference

### Base URL
```
Local: http://localhost:8080/api
```

### Endpoints

#### 1. Health Check
```http
GET /api/health

Response:
{
  "status": "ok",
  "message": "IdeasSpark API is running"
}
```

#### 2. Get Random Project
```http
GET /api/projects/random
GET /api/projects/random?category=Web Development
GET /api/projects/random?difficulty=beginner
GET /api/projects/random?category=Web Development&difficulty=intermediate

Response: Project object (see below)
```

#### 3. Get All Projects
```http
GET /api/projects
GET /api/projects?limit=10
GET /api/projects?category=Mobile Development&limit=5
GET /api/projects?difficulty=advanced&offset=10

Response:
{
  "projects": [Project, Project, ...],
  "total": 20
}
```

#### 4. Get Project by ID
```http
GET /api/projects/1
GET /api/projects/42

Response: Single Project object
```

#### 5. Get Categories
```http
GET /api/projects/categories

Response:
{
  "categories": [
    "Web Development",
    "Mobile Development",
    "API Development",
    ...
  ]
}
```

#### 6. Create Project (coming in Phase 2)
```http
POST /api/projects
Content-Type: application/json

{
  "title": "Your Project",
  "description": "Description here",
  "category": "Web Development",
  "difficulty": "intermediate",
  "time_estimate": "1 week",
  "tech_stacks": [...],
  "apis": [...],
  "portfolio_score": 8
}

Response: Created Project object
```

## Project Object Structure

```typescript
{
  id: number,
  title: string,
  description: string,
  category: string,
  difficulty: "beginner" | "intermediate" | "advanced",
  time_estimate: string,
  tech_stacks: [
    {
      frontend?: string,
      backend?: string,
      database?: string,
      other?: string
    }
  ],
  apis: string[],
  portfolio_score: number,  // 1-10
  monetization_tip?: string,
  learning_paths?: string[],
  created_by?: number,
  votes: number,
  created_at: string,
  updated_at: string
}
```

## Environment Variables

### Backend (.env)
```env
PORT=8080
DATABASE_URL=postgres://user:password@localhost:5432/ideasspark?sslmode=disable
JWT_SECRET=your-secret-key  # Phase 2
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8080/api
```

## Useful Database Queries

```sql
-- Count projects by category
SELECT category, COUNT(*)
FROM projects
GROUP BY category
ORDER BY COUNT(*) DESC;

-- Get highest portfolio score projects
SELECT title, portfolio_score
FROM projects
ORDER BY portfolio_score DESC
LIMIT 10;

-- Get all beginner projects
SELECT title, category, time_estimate
FROM projects
WHERE difficulty = 'beginner';

-- Search projects by keyword
SELECT title, description
FROM projects
WHERE title ILIKE '%chat%' OR description ILIKE '%chat%';

-- Add a new project manually
INSERT INTO projects (
  title, description, category, difficulty,
  time_estimate, tech_stacks, apis, portfolio_score
) VALUES (
  'My Awesome Project',
  'A description',
  'Web Development',
  'intermediate',
  '1 week',
  '[{"frontend": "React", "backend": "Node.js"}]'::jsonb,
  '["Some API"]'::jsonb,
  8
);
```

## File Locations

### Frontend
```
client/src/
├── App.tsx                    → Main app component
├── components/
│   └── ProjectCard.tsx        → Project display card
├── services/
│   └── api.ts                 → API service layer
├── types/
│   └── index.ts               → TypeScript types
└── index.css                  → Tailwind styles
```

### Backend
```
server/
├── main.go                    → Server entry point
├── database/
│   ├── db.go                  → Database connection
│   ├── schema.sql             → Table definitions
│   └── seed.sql               → Initial data
├── handlers/
│   └── projects.go            → API handlers
├── models/
│   └── project.go             → Data models
└── routes/
    └── routes.go              → Route definitions
```

## Troubleshooting Quick Fixes

### Database Issues
```bash
# Restart PostgreSQL
sudo service postgresql restart  # Linux
brew services restart postgresql  # Mac

# Reset database
dropdb ideasspark
createdb ideasspark
psql ideasspark < server/database/schema.sql
psql ideasspark < server/database/seed.sql
```

### Backend Issues
```bash
# Clear Go cache
go clean -cache

# Reinstall dependencies
rm go.sum
go mod download
```

### Frontend Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf client/.vite
```

## Port Reference

| Service | Port | URL |
|---------|------|-----|
| Frontend Dev | 5173 | http://localhost:5173 |
| Backend API | 8080 | http://localhost:8080 |
| PostgreSQL | 5432 | localhost:5432 |

## Git Workflow

```bash
# Initial commit
git init
git add .
git commit -m "Initial commit: IdeasSpark MVP"

# Create GitHub repo and push
git remote add origin <your-repo-url>
git push -u origin main

# Feature branch workflow
git checkout -b feature/user-auth
# ... make changes ...
git add .
git commit -m "Add user authentication"
git push origin feature/user-auth
```

## Testing Endpoints with curl

```bash
# Health check
curl http://localhost:8080/api/health

# Random project
curl http://localhost:8080/api/projects/random

# With filters
curl "http://localhost:8080/api/projects/random?category=Web%20Development&difficulty=beginner"

# Get categories
curl http://localhost:8080/api/projects/categories

# Get all projects
curl http://localhost:8080/api/projects

# Get project by ID
curl http://localhost:8080/api/projects/1

# Create project (POST)
curl -X POST http://localhost:8080/api/projects \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Project",
    "description": "A test",
    "category": "Web Development",
    "difficulty": "beginner",
    "time_estimate": "2 days",
    "tech_stacks": [{"frontend": "React"}],
    "apis": [],
    "portfolio_score": 5
  }'
```

## Keyboard Shortcuts (VSCode)

| Action | Shortcut |
|--------|----------|
| Open terminal | Ctrl + ` |
| Split terminal | Ctrl + Shift + 5 |
| Search files | Ctrl + P |
| Search in files | Ctrl + Shift + F |
| Format document | Shift + Alt + F |
| Go to definition | F12 |
| Show all commands | Ctrl + Shift + P |

## Resources

- **React Docs**: https://react.dev
- **Go Docs**: https://go.dev/doc/
- **Fiber Framework**: https://gofiber.io
- **TailwindCSS**: https://tailwindcss.com
- **PostgreSQL**: https://www.postgresql.org/docs/

---

**Pro Tip:** Bookmark this page for quick reference while developing! 🚀
