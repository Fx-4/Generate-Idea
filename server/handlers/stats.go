package handlers

import (
	"ideasspark-api/database"

	"github.com/gofiber/fiber/v2"
)

// GetUserStats returns statistics for the authenticated user
func GetUserStats(c *fiber.Ctx) error {
	userID := c.Locals("userID").(int)

	// Get favorites count
	var favoritesCount int
	err := database.DB.QueryRow(`SELECT COUNT(*) FROM user_favorites WHERE user_id = $1`, userID).Scan(&favoritesCount)
	if err != nil {
		favoritesCount = 0
	}

	// Get total votes given
	var votesGivenCount int
	err = database.DB.QueryRow(`SELECT COUNT(*) FROM user_votes WHERE user_id = $1`, userID).Scan(&votesGivenCount)
	if err != nil {
		votesGivenCount = 0
	}

	// Get upvotes and downvotes breakdown
	var upvotesCount, downvotesCount int
	database.DB.QueryRow(`SELECT COUNT(*) FROM user_votes WHERE user_id = $1 AND vote_type = 'up'`, userID).Scan(&upvotesCount)
	database.DB.QueryRow(`SELECT COUNT(*) FROM user_votes WHERE user_id = $1 AND vote_type = 'down'`, userID).Scan(&downvotesCount)

	// Get projects created by user
	var projectsCreatedCount int
	err = database.DB.QueryRow(`SELECT COUNT(*) FROM projects WHERE created_by = $1`, userID).Scan(&projectsCreatedCount)
	if err != nil {
		projectsCreatedCount = 0
	}

	// Get total votes received on user's projects
	var votesReceivedTotal int
	err = database.DB.QueryRow(`SELECT COALESCE(SUM(votes), 0) FROM projects WHERE created_by = $1`, userID).Scan(&votesReceivedTotal)
	if err != nil {
		votesReceivedTotal = 0
	}

	// Get most favorited project by user
	type FavoriteProject struct {
		ID              int    `json:"id"`
		Title           string `json:"title"`
		Category        string `json:"category"`
		PortfolioScore  int    `json:"portfolio_score"`
		Votes           int    `json:"votes"`
	}

	var topFavorite *FavoriteProject
	query := `SELECT p.id, p.title, p.category, p.portfolio_score, p.votes
	          FROM projects p
	          INNER JOIN user_favorites uf ON p.id = uf.project_id
	          WHERE uf.user_id = $1
	          ORDER BY p.portfolio_score DESC, p.votes DESC
	          LIMIT 1`

	var fav FavoriteProject
	err = database.DB.QueryRow(query, userID).Scan(&fav.ID, &fav.Title, &fav.Category, &fav.PortfolioScore, &fav.Votes)
	if err == nil {
		topFavorite = &fav
	}

	// Get user's most popular project (if they created any)
	var topProject *FavoriteProject
	if projectsCreatedCount > 0 {
		query = `SELECT id, title, category, portfolio_score, votes
		         FROM projects
		         WHERE created_by = $1
		         ORDER BY votes DESC, portfolio_score DESC
		         LIMIT 1`

		var proj FavoriteProject
		err = database.DB.QueryRow(query, userID).Scan(&proj.ID, &proj.Title, &proj.Category, &proj.PortfolioScore, &proj.Votes)
		if err == nil {
			topProject = &proj
		}
	}

	return c.JSON(fiber.Map{
		"user_id": userID,
		"stats": fiber.Map{
			"favorites_count":       favoritesCount,
			"votes_given_count":     votesGivenCount,
			"upvotes_count":         upvotesCount,
			"downvotes_count":       downvotesCount,
			"projects_created":      projectsCreatedCount,
			"votes_received_total":  votesReceivedTotal,
		},
		"top_favorite_project": topFavorite,
		"top_created_project":  topProject,
	})
}

// GetUserActivity returns recent activity for the authenticated user
func GetUserActivity(c *fiber.Ctx) error {
	userID := c.Locals("userID").(int)
	limit := c.Query("limit", "20")

	type Activity struct {
		Type      string `json:"type"` // "favorite", "vote", "project_created"
		Timestamp string `json:"timestamp"`
		ProjectID int    `json:"project_id"`
		Title     string `json:"title"`
		VoteType  string `json:"vote_type,omitempty"`
	}

	activities := []Activity{}

	// Get recent favorites
	favQuery := `SELECT 'favorite' as type, uf.created_at, p.id, p.title
	             FROM user_favorites uf
	             INNER JOIN projects p ON uf.project_id = p.id
	             WHERE uf.user_id = $1
	             ORDER BY uf.created_at DESC
	             LIMIT $2`

	rows, err := database.DB.Query(favQuery, userID, limit)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var act Activity
			rows.Scan(&act.Type, &act.Timestamp, &act.ProjectID, &act.Title)
			activities = append(activities, act)
		}
	}

	// Get recent votes
	voteQuery := `SELECT 'vote' as type, uv.created_at, p.id, p.title, uv.vote_type
	              FROM user_votes uv
	              INNER JOIN projects p ON uv.project_id = p.id
	              WHERE uv.user_id = $1
	              ORDER BY uv.created_at DESC
	              LIMIT $2`

	rows, err = database.DB.Query(voteQuery, userID, limit)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var act Activity
			rows.Scan(&act.Type, &act.Timestamp, &act.ProjectID, &act.Title, &act.VoteType)
			activities = append(activities, act)
		}
	}

	// Get recent projects created
	projectQuery := `SELECT 'project_created' as type, created_at, id, title
	                 FROM projects
	                 WHERE created_by = $1
	                 ORDER BY created_at DESC
	                 LIMIT $2`

	rows, err = database.DB.Query(projectQuery, userID, limit)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var act Activity
			rows.Scan(&act.Type, &act.Timestamp, &act.ProjectID, &act.Title)
			activities = append(activities, act)
		}
	}

	return c.JSON(fiber.Map{
		"activities": activities,
		"total":      len(activities),
	})
}

// GetLeaderboard returns top users by different metrics
func GetLeaderboard(c *fiber.Ctx) error {
	metric := c.Query("metric", "votes_received") // votes_received, projects_created, votes_given
	limit := c.Query("limit", "10")

	type LeaderboardEntry struct {
		UserID   int    `json:"user_id"`
		Username string `json:"username"`
		Email    string `json:"email"`
		Score    int    `json:"score"`
		Rank     int    `json:"rank"`
	}

	var query string
	switch metric {
	case "votes_received":
		// Total votes received on user's projects
		query = `SELECT u.id, u.username, u.email, COALESCE(SUM(p.votes), 0) as score
		         FROM users u
		         LEFT JOIN projects p ON u.id = p.created_by
		         GROUP BY u.id, u.username, u.email
		         HAVING COALESCE(SUM(p.votes), 0) > 0
		         ORDER BY score DESC
		         LIMIT $1`

	case "projects_created":
		// Total projects created
		query = `SELECT u.id, u.username, u.email, COUNT(p.id) as score
		         FROM users u
		         INNER JOIN projects p ON u.id = p.created_by
		         GROUP BY u.id, u.username, u.email
		         ORDER BY score DESC
		         LIMIT $1`

	case "votes_given":
		// Total votes given
		query = `SELECT u.id, u.username, u.email, COUNT(uv.id) as score
		         FROM users u
		         INNER JOIN user_votes uv ON u.id = uv.user_id
		         GROUP BY u.id, u.username, u.email
		         ORDER BY score DESC
		         LIMIT $1`

	default:
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid metric. Use: votes_received, projects_created, or votes_given",
		})
	}

	rows, err := database.DB.Query(query, limit)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error":   "Failed to fetch leaderboard",
			"details": err.Error(),
		})
	}
	defer rows.Close()

	leaderboard := []LeaderboardEntry{}
	rank := 1

	for rows.Next() {
		var entry LeaderboardEntry
		err := rows.Scan(&entry.UserID, &entry.Username, &entry.Email, &entry.Score)
		if err != nil {
			continue
		}
		entry.Rank = rank
		rank++
		leaderboard = append(leaderboard, entry)
	}

	return c.JSON(fiber.Map{
		"metric":      metric,
		"leaderboard": leaderboard,
		"total":       len(leaderboard),
	})
}

// GetGlobalStats returns overall platform statistics
func GetGlobalStats(c *fiber.Ctx) error {
	var totalUsers, totalProjects, totalVotes, totalFavorites int

	database.DB.QueryRow(`SELECT COUNT(*) FROM users`).Scan(&totalUsers)
	database.DB.QueryRow(`SELECT COUNT(*) FROM projects`).Scan(&totalProjects)
	database.DB.QueryRow(`SELECT COUNT(*) FROM user_votes`).Scan(&totalVotes)
	database.DB.QueryRow(`SELECT COUNT(*) FROM user_favorites`).Scan(&totalFavorites)

	var aiGeneratedCount, userContributedCount int
	database.DB.QueryRow(`SELECT COUNT(*) FROM projects WHERE is_ai_generated = true`).Scan(&aiGeneratedCount)
	database.DB.QueryRow(`SELECT COUNT(*) FROM projects WHERE source = 'user_contributed'`).Scan(&userContributedCount)

	// Most popular category
	var topCategory string
	var topCategoryCount int
	err := database.DB.QueryRow(`SELECT category, COUNT(*) as count
	                              FROM projects
	                              GROUP BY category
	                              ORDER BY count DESC
	                              LIMIT 1`).Scan(&topCategory, &topCategoryCount)
	if err != nil {
		topCategory = "N/A"
		topCategoryCount = 0
	}

	return c.JSON(fiber.Map{
		"total_users":            totalUsers,
		"total_projects":         totalProjects,
		"total_votes":            totalVotes,
		"total_favorites":        totalFavorites,
		"ai_generated_projects":  aiGeneratedCount,
		"user_contributed_projects": userContributedCount,
		"most_popular_category": fiber.Map{
			"name":  topCategory,
			"count": topCategoryCount,
		},
	})
}
