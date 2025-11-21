# IdeasSpark API Documentation

**Base URL:** `http://localhost:8080/api`

**Version:** 1.0

---

## Table of Contents

1. [Authentication](#authentication)
2. [Projects](#projects)
3. [AI Generation](#ai-generation)
4. [Favorites](#favorites)
5. [Voting](#voting)
6. [Statistics](#statistics)
7. [Error Responses](#error-responses)

---

## Authentication

All authenticated endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Register

Create a new user account.

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "securepassword123"
}
```

**Response:** `201 Created`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "johndoe",
    "created_at": "2025-11-21T10:00:00Z",
    "updated_at": "2025-11-21T10:00:00Z"
  }
}
```

**Errors:**
- `400` - Email, username, or password missing
- `409` - Email or username already exists

---

### Login

Authenticate and get JWT token.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "johndoe",
    "created_at": "2025-11-21T10:00:00Z",
    "updated_at": "2025-11-21T10:00:00Z"
  }
}
```

**Errors:**
- `401` - Invalid credentials

---

### Get Current User

Get authenticated user's information.

**Endpoint:** `GET /auth/me`

**Headers:** 🔒 Requires authentication

**Response:** `200 OK`
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "johndoe",
  "created_at": "2025-11-21T10:00:00Z",
  "updated_at": "2025-11-21T10:00:00Z"
}
```

---

## Projects

### Get Random Project

Get a random project idea with optional filters.

**Endpoint:** `GET /projects/random`

**Query Parameters:**
- `category` (optional) - Filter by category
- `difficulty` (optional) - beginner, intermediate, or advanced

**Example:** `GET /projects/random?category=Web Development&difficulty=beginner`

**Response:** `200 OK`
```json
{
  "id": 1,
  "title": "Real-time Chat Application",
  "description": "Build a WhatsApp-like chat app with real-time messaging...",
  "category": "Web Development",
  "difficulty": "intermediate",
  "time_estimate": "1-2 weeks",
  "tech_stacks": [
    {
      "frontend": "React",
      "backend": "Node.js + Socket.io",
      "database": "MongoDB"
    }
  ],
  "apis": ["Socket.io", "Cloudinary API"],
  "portfolio_score": 9,
  "monetization_tip": "Add premium features like custom themes...",
  "learning_paths": ["https://socket.io/docs/"],
  "votes": 15,
  "is_ai_generated": false,
  "source": "curated",
  "created_at": "2025-11-20T10:00:00Z",
  "updated_at": "2025-11-20T10:00:00Z"
}
```

**Errors:**
- `404` - No projects found matching criteria

---

### Advanced Search

Search and filter projects with multiple criteria.

**Endpoint:** `GET /projects/search`

**Query Parameters:**
- `keyword` - Search in title and description
- `category` - Filter by category
- `difficulty` - beginner, intermediate, or advanced
- `tech_stack` - Search in tech stacks (partial match)
- `min_score` - Minimum portfolio score (1-10)
- `max_score` - Maximum portfolio score (1-10)
- `ai_generated` - Filter AI-generated (true/false)
- `sort_by` - votes, created_at, portfolio_score, title (default: votes)
- `sort_order` - asc or desc (default: desc)
- `limit` - Results per page (default: 20)
- `offset` - Pagination offset (default: 0)

**Example:** `GET /projects/search?keyword=chat&tech_stack=React&min_score=7&sort_by=votes`

**Response:** `200 OK`
```json
{
  "projects": [...],
  "total": 45,
  "limit": 20,
  "offset": 0,
  "current_page": 1,
  "total_pages": 3
}
```

---

### Get All Projects

Get all projects with basic filtering.

**Endpoint:** `GET /projects`

**Query Parameters:**
- `category` (optional)
- `difficulty` (optional)
- `limit` (default: 20)
- `offset` (default: 0)

**Response:** `200 OK`
```json
{
  "projects": [...],
  "total": 25
}
```

---

### Get Project by ID

Get a specific project by ID.

**Endpoint:** `GET /projects/:id`

**Response:** `200 OK` - Returns project object

**Errors:**
- `404` - Project not found

---

### Get Categories

Get all unique project categories.

**Endpoint:** `GET /projects/categories`

**Response:** `200 OK`
```json
{
  "categories": [
    "Web Development",
    "Mobile Development",
    "API Development",
    "CLI Tool",
    "Game Development",
    "Browser Extension",
    "Data Science",
    "Productivity",
    "Blockchain"
  ]
}
```

---

### Top Rated Projects

Get projects with highest portfolio scores.

**Endpoint:** `GET /projects/top-rated`

**Query Parameters:**
- `limit` (default: 10)

**Response:** `200 OK`
```json
{
  "projects": [...],
  "total": 10
}
```

---

### Trending Projects

Get projects with most votes in recent timeframe.

**Endpoint:** `GET /projects/trending`

**Query Parameters:**
- `days` - Timeframe in days (default: 7)
- `limit` (default: 10)

**Response:** `200 OK`
```json
{
  "projects": [...],
  "total": 10
}
```

---

### Get AI-Generated Ideas

Get all AI-generated project ideas.

**Endpoint:** `GET /projects/ai-generated`

**Query Parameters:**
- `limit` (default: 20)
- `offset` (default: 0)

**Response:** `200 OK`
```json
{
  "projects": [...],
  "total": 15
}
```

---

### Create Project

Create a new project idea.

**Endpoint:** `POST /projects`

**Headers:** 🔒 Requires authentication

**Request Body:**
```json
{
  "title": "Your Project Title",
  "description": "Detailed description...",
  "category": "Web Development",
  "difficulty": "intermediate",
  "time_estimate": "1 week",
  "tech_stacks": [
    {
      "frontend": "React",
      "backend": "Node.js",
      "database": "PostgreSQL"
    }
  ],
  "apis": ["Stripe API", "SendGrid"],
  "portfolio_score": 8,
  "monetization_tip": "Offer premium features...",
  "learning_paths": ["https://react.dev"]
}
```

**Response:** `201 Created` - Returns created project

---

### Delete Project

Delete a project by ID.

**Endpoint:** `DELETE /projects/:id`

**Headers:** 🔒 Requires authentication

**Response:** `200 OK`
```json
{
  "message": "Project deleted successfully",
  "id": "1"
}
```

**Errors:**
- `404` - Project not found

---

## AI Generation

### Generate Custom Idea

Generate a custom project idea without saving to database.

**Endpoint:** `POST /ai/generate`

**Request Body:**
```json
{
  "skill_level": "intermediate",
  "tech_stack": "React, Node.js, PostgreSQL",
  "time_available": "1-2 weeks",
  "category": "Web Development",
  "interests": "automation, productivity tools"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "project": {
    "title": "Smart Task Manager with AI Categorization",
    "description": "...",
    "category": "Web Development",
    "difficulty": "intermediate",
    "tech_stacks": [...],
    "portfolio_score": 8
  },
  "message": "AI-generated project idea created successfully"
}
```

**Note:** If GEMINI_API_KEY is not set or set to `YOUR_NEW_API_KEY_HERE`, returns demo/sample responses.

---

### Generate and Save Idea

Generate a custom project idea and save to database.

**Endpoint:** `POST /ai/generate-and-save`

**Request Body:** Same as `/ai/generate`

**Response:** `201 Created` - Returns saved project with ID and timestamps

---

## Favorites

All favorites endpoints require authentication.

### Get User Favorites

Get all favorited projects for the authenticated user.

**Endpoint:** `GET /favorites`

**Headers:** 🔒 Requires authentication

**Response:** `200 OK`
```json
{
  "favorites": [...],
  "total": 5
}
```

---

### Add Favorite

Add a project to user's favorites.

**Endpoint:** `POST /favorites`

**Headers:** 🔒 Requires authentication

**Request Body:**
```json
{
  "project_id": 1
}
```

**Response:** `201 Created`
```json
{
  "message": "Project added to favorites"
}
```

**Errors:**
- `404` - Project not found
- Silently ignores if already favorited

---

### Remove Favorite

Remove a project from favorites.

**Endpoint:** `DELETE /favorites/:project_id`

**Headers:** 🔒 Requires authentication

**Response:** `200 OK`
```json
{
  "message": "Project removed from favorites"
}
```

**Errors:**
- `404` - Favorite not found

---

## Voting

All voting endpoints require authentication.

### Vote on Project

Upvote or downvote a project.

**Endpoint:** `POST /votes`

**Headers:** 🔒 Requires authentication

**Request Body:**
```json
{
  "project_id": 1,
  "vote_type": "up"
}
```

**Vote Type:** `"up"` or `"down"`

**Behavior:**
- Voting the same type again **removes** the vote (toggle)
- Voting opposite type **changes** the vote
- Project vote count updates automatically

**Response:** `201 Created` (new vote) or `200 OK` (updated/removed)
```json
{
  "message": "Vote added",
  "vote_type": "up"
}
```

**Errors:**
- `400` - Invalid vote_type or missing project_id
- `404` - Project not found

---

### Get User Votes

Get all votes for the authenticated user.

**Endpoint:** `GET /votes`

**Headers:** 🔒 Requires authentication

**Response:** `200 OK`
```json
{
  "votes": {
    "1": "up",
    "5": "down",
    "12": "up"
  }
}
```

---

## Statistics

### Global Platform Stats

Get overall platform statistics.

**Endpoint:** `GET /stats/global`

**Response:** `200 OK`
```json
{
  "total_users": 100,
  "total_projects": 250,
  "total_votes": 500,
  "total_favorites": 300,
  "ai_generated_projects": 50,
  "user_contributed_projects": 25,
  "most_popular_category": {
    "name": "Web Development",
    "count": 80
  }
}
```

---

### Leaderboard

Get top users by different metrics.

**Endpoint:** `GET /stats/leaderboard`

**Query Parameters:**
- `metric` - votes_received, projects_created, or votes_given (default: votes_received)
- `limit` (default: 10)

**Example:** `GET /stats/leaderboard?metric=projects_created&limit=5`

**Response:** `200 OK`
```json
{
  "metric": "projects_created",
  "leaderboard": [
    {
      "user_id": 5,
      "username": "johndoe",
      "email": "john@example.com",
      "score": 15,
      "rank": 1
    },
    {
      "user_id": 3,
      "username": "janedoe",
      "email": "jane@example.com",
      "score": 12,
      "rank": 2
    }
  ],
  "total": 2
}
```

**Errors:**
- `400` - Invalid metric

---

### User Personal Stats

Get statistics for the authenticated user.

**Endpoint:** `GET /stats/me`

**Headers:** 🔒 Requires authentication

**Response:** `200 OK`
```json
{
  "user_id": 3,
  "stats": {
    "favorites_count": 5,
    "votes_given_count": 10,
    "upvotes_count": 8,
    "downvotes_count": 2,
    "projects_created": 3,
    "votes_received_total": 25
  },
  "top_favorite_project": {
    "id": 12,
    "title": "Real-time Chat App",
    "category": "Web Development",
    "portfolio_score": 9,
    "votes": 45
  },
  "top_created_project": {
    "id": 15,
    "title": "My Awesome Project",
    "category": "Mobile Development",
    "portfolio_score": 8,
    "votes": 30
  }
}
```

---

### User Activity Timeline

Get recent activity for the authenticated user.

**Endpoint:** `GET /stats/activity`

**Headers:** 🔒 Requires authentication

**Query Parameters:**
- `limit` (default: 20)

**Response:** `200 OK`
```json
{
  "activities": [
    {
      "type": "favorite",
      "timestamp": "2025-11-21T12:00:00Z",
      "project_id": 5,
      "title": "Chat Application"
    },
    {
      "type": "vote",
      "timestamp": "2025-11-21T11:30:00Z",
      "project_id": 3,
      "title": "Weather Dashboard",
      "vote_type": "up"
    },
    {
      "type": "project_created",
      "timestamp": "2025-11-21T10:00:00Z",
      "project_id": 12,
      "title": "My New Project"
    }
  ],
  "total": 3
}
```

**Activity Types:**
- `favorite` - User favorited a project
- `vote` - User voted on a project
- `project_created` - User created a project

---

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message",
  "details": "Optional detailed error information"
}
```

**Common HTTP Status Codes:**
- `200` - OK
- `201` - Created
- `400` - Bad Request (invalid input)
- `401` - Unauthorized (authentication required)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

---

## Rate Limiting

Currently no rate limiting is implemented. In production, consider adding rate limits to prevent abuse.

---

## CORS

The API allows all origins (`*`). In production, configure specific allowed origins.

---

## Notes

- All timestamps are in ISO 8601 format (UTC)
- JWT tokens expire after 7 days
- Password minimum length: 6 characters
- Portfolio scores range from 1-10
- All JSON fields are case-sensitive

---

**Last Updated:** November 21, 2025
**API Version:** 1.0
