package handlers

import (
	"ideasspark-api/database"

	"github.com/gofiber/fiber/v2"
)

// RateProject allows a user to rate a project (1-5 stars)
func RateProject(c *fiber.Ctx) error {
	userID := c.Locals("userID").(int)

	var req struct {
		ProjectID int `json:"project_id"`
		Rating    int `json:"rating"` // 1-5 stars
	}

	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	// Validation
	if req.ProjectID == 0 {
		return c.Status(400).JSON(fiber.Map{
			"error": "Project ID is required",
		})
	}

	if req.Rating < 1 || req.Rating > 5 {
		return c.Status(400).JSON(fiber.Map{
			"error": "Rating must be between 1 and 5",
		})
	}

	// Check if project exists
	var exists bool
	err := database.DB.QueryRow("SELECT EXISTS(SELECT 1 FROM projects WHERE id = $1)", req.ProjectID).Scan(&exists)
	if err != nil || !exists {
		return c.Status(404).JSON(fiber.Map{
			"error": "Project not found",
		})
	}

	// Check if user already rated this project
	var existingRating int
	err = database.DB.QueryRow("SELECT rating FROM user_ratings WHERE user_id = $1 AND project_id = $2", userID, req.ProjectID).Scan(&existingRating)

	if err == nil {
		// Update existing rating
		_, err = database.DB.Exec("UPDATE user_ratings SET rating = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 AND project_id = $3",
			req.Rating, userID, req.ProjectID)

		if err != nil {
			return c.Status(500).JSON(fiber.Map{
				"error":   "Failed to update rating",
				"details": err.Error(),
			})
		}

		return c.JSON(fiber.Map{
			"message":        "Rating updated successfully",
			"rating":         req.Rating,
			"previous_rating": existingRating,
		})
	}

	// Insert new rating
	_, err = database.DB.Exec("INSERT INTO user_ratings (user_id, project_id, rating) VALUES ($1, $2, $3)",
		userID, req.ProjectID, req.Rating)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error":   "Failed to add rating",
			"details": err.Error(),
		})
	}

	return c.Status(201).JSON(fiber.Map{
		"message": "Rating added successfully",
		"rating":  req.Rating,
	})
}

// GetUserRatings returns all ratings given by the authenticated user
func GetUserRatings(c *fiber.Ctx) error {
	userID := c.Locals("userID").(int)

	query := `SELECT project_id, rating, created_at, updated_at FROM user_ratings WHERE user_id = $1 ORDER BY updated_at DESC`

	rows, err := database.DB.Query(query, userID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch ratings",
		})
	}
	defer rows.Close()

	type UserRating struct {
		ProjectID int    `json:"project_id"`
		Rating    int    `json:"rating"`
		CreatedAt string `json:"created_at"`
		UpdatedAt string `json:"updated_at"`
	}

	ratings := []UserRating{}
	for rows.Next() {
		var rating UserRating
		if err := rows.Scan(&rating.ProjectID, &rating.Rating, &rating.CreatedAt, &rating.UpdatedAt); err != nil {
			continue
		}
		ratings = append(ratings, rating)
	}

	return c.JSON(fiber.Map{
		"ratings": ratings,
		"total":   len(ratings),
	})
}

// GetProjectRatings returns rating statistics for a specific project
func GetProjectRatings(c *fiber.Ctx) error {
	projectID := c.Params("id")

	// Get project rating stats
	var averageRating float64
	var ratingsCount int

	err := database.DB.QueryRow("SELECT average_rating, ratings_count FROM projects WHERE id = $1", projectID).Scan(&averageRating, &ratingsCount)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{
			"error": "Project not found",
		})
	}

	// Get rating distribution (count of each star rating)
	query := `SELECT rating, COUNT(*) as count
	          FROM user_ratings
	          WHERE project_id = $1
	          GROUP BY rating
	          ORDER BY rating DESC`

	rows, err := database.DB.Query(query, projectID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch rating distribution",
		})
	}
	defer rows.Close()

	distribution := map[int]int{
		5: 0,
		4: 0,
		3: 0,
		2: 0,
		1: 0,
	}

	for rows.Next() {
		var rating, count int
		if err := rows.Scan(&rating, &count); err == nil {
			distribution[rating] = count
		}
	}

	// Check if current user (if authenticated) has rated this project
	var userRating *int
	if userIDVal := c.Locals("userID"); userIDVal != nil {
		userID := userIDVal.(int)
		var rating int
		err := database.DB.QueryRow("SELECT rating FROM user_ratings WHERE user_id = $1 AND project_id = $2", userID, projectID).Scan(&rating)
		if err == nil {
			userRating = &rating
		}
	}

	return c.JSON(fiber.Map{
		"project_id":      projectID,
		"average_rating":  averageRating,
		"ratings_count":   ratingsCount,
		"distribution":    distribution,
		"user_rating":     userRating,
	})
}

// RemoveRating allows a user to remove their rating
func RemoveRating(c *fiber.Ctx) error {
	userID := c.Locals("userID").(int)
	projectID := c.Params("project_id")

	result, err := database.DB.Exec("DELETE FROM user_ratings WHERE user_id = $1 AND project_id = $2", userID, projectID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error":   "Failed to remove rating",
			"details": err.Error(),
		})
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		return c.Status(404).JSON(fiber.Map{
			"error": "Rating not found",
		})
	}

	return c.JSON(fiber.Map{
		"message": "Rating removed successfully",
	})
}

// GetTopRatedProjects returns projects with highest average ratings
func GetTopRatedProjectsByRating(c *fiber.Ctx) error {
	limit := c.Query("limit", "10")
	minRatings := c.Query("min_ratings", "3") // Minimum number of ratings to be considered

	query := `SELECT id, title, description, category, difficulty, time_estimate,
	          tech_stacks, apis, portfolio_score, monetization_tip, learning_paths,
	          created_by, votes, is_ai_generated, source, average_rating, ratings_count,
	          created_at, updated_at
	          FROM projects
	          WHERE ratings_count >= $1
	          ORDER BY average_rating DESC, ratings_count DESC
	          LIMIT $2`

	rows, err := database.DB.Query(query, minRatings, limit)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch top-rated projects",
		})
	}
	defer rows.Close()

	type ProjectWithRating struct {
		ID              int         `json:"id"`
		Title           string      `json:"title"`
		Description     string      `json:"description"`
		Category        string      `json:"category"`
		Difficulty      string      `json:"difficulty"`
		TimeEstimate    string      `json:"time_estimate"`
		PortfolioScore  int         `json:"portfolio_score"`
		MonetizationTip string      `json:"monetization_tip,omitempty"`
		Votes           int         `json:"votes"`
		IsAIGenerated   bool        `json:"is_ai_generated"`
		Source          string      `json:"source"`
		AverageRating   float64     `json:"average_rating"`
		RatingsCount    int         `json:"ratings_count"`
		CreatedAt       string      `json:"created_at"`
		UpdatedAt       string      `json:"updated_at"`
	}

	projects := []ProjectWithRating{}

	for rows.Next() {
		var project ProjectWithRating
		var techStacksJSON, apisJSON, learningPathsJSON []byte
		var createdBy *int

		err := rows.Scan(
			&project.ID,
			&project.Title,
			&project.Description,
			&project.Category,
			&project.Difficulty,
			&project.TimeEstimate,
			&techStacksJSON,
			&apisJSON,
			&project.PortfolioScore,
			&project.MonetizationTip,
			&learningPathsJSON,
			&createdBy,
			&project.Votes,
			&project.IsAIGenerated,
			&project.Source,
			&project.AverageRating,
			&project.RatingsCount,
			&project.CreatedAt,
			&project.UpdatedAt,
		)

		if err != nil {
			continue
		}

		projects = append(projects, project)
	}

	return c.JSON(fiber.Map{
		"projects": projects,
		"total":    len(projects),
	})
}
