package handlers

import (
	"encoding/json"
	"ideasspark-api/database"
	"ideasspark-api/models"

	"github.com/gofiber/fiber/v2"
)

// GetUserFavorites returns all favorites for the current user
func GetUserFavorites(c *fiber.Ctx) error {
	userID := c.Locals("userID").(int)

	query := `
		SELECT p.id, p.title, p.description, p.category, p.difficulty,
		       p.time_estimate, p.tech_stacks, p.apis, p.portfolio_score,
		       p.monetization_tip, p.learning_paths, p.created_by, p.votes,
		       p.is_ai_generated, p.source, p.created_at, p.updated_at
		FROM projects p
		INNER JOIN user_favorites uf ON p.id = uf.project_id
		WHERE uf.user_id = $1
		ORDER BY uf.created_at DESC
	`

	rows, err := database.DB.Query(query, userID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch favorites",
		})
	}
	defer rows.Close()

	projects := []models.Project{}

	for rows.Next() {
		var project models.Project
		var techStacksJSON, apisJSON, learningPathsJSON []byte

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
			&project.CreatedBy,
			&project.Votes,
			&project.IsAIGenerated,
			&project.Source,
			&project.CreatedAt,
			&project.UpdatedAt,
		)

		if err != nil {
			continue
		}

		// Parse JSON fields
		json.Unmarshal(techStacksJSON, &project.TechStacks)
		json.Unmarshal(apisJSON, &project.APIs)
		json.Unmarshal(learningPathsJSON, &project.LearningPaths)

		projects = append(projects, project)
	}

	return c.JSON(fiber.Map{
		"favorites": projects,
		"total":     len(projects),
	})
}

// AddFavorite adds a project to user's favorites
func AddFavorite(c *fiber.Ctx) error {
	userID := c.Locals("userID").(int)

	var req struct {
		ProjectID int `json:"project_id"`
	}

	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	if req.ProjectID == 0 {
		return c.Status(400).JSON(fiber.Map{
			"error": "Project ID is required",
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

	// Insert favorite (ignore if already exists)
	query := `INSERT INTO user_favorites (user_id, project_id)
	          VALUES ($1, $2)
	          ON CONFLICT (user_id, project_id) DO NOTHING`

	_, err = database.DB.Exec(query, userID, req.ProjectID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to add favorite",
		})
	}

	return c.Status(201).JSON(fiber.Map{
		"message": "Project added to favorites",
	})
}

// RemoveFavorite removes a project from user's favorites
func RemoveFavorite(c *fiber.Ctx) error {
	userID := c.Locals("userID").(int)
	projectID, err := c.ParamsInt("id")

	if err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid project ID",
		})
	}

	query := `DELETE FROM user_favorites WHERE user_id = $1 AND project_id = $2`

	result, err := database.DB.Exec(query, userID, projectID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to remove favorite",
		})
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		return c.Status(404).JSON(fiber.Map{
			"error": "Favorite not found",
		})
	}

	return c.JSON(fiber.Map{
		"message": "Project removed from favorites",
	})
}
