package handlers

import (
	"database/sql"
	"encoding/json"
	"ideasspark-api/database"
	"ideasspark-api/models"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

// GetRandomProject returns a random project based on filters
func GetRandomProject(c *fiber.Ctx) error {
	category := c.Query("category")
	difficulty := c.Query("difficulty")

	query := `SELECT id, title, description, category, difficulty, time_estimate,
	          tech_stacks, apis, portfolio_score, monetization_tip, learning_paths,
	          created_by, votes, created_at, updated_at
	          FROM projects WHERE 1=1`

	args := []interface{}{}
	argPos := 1

	if category != "" {
		query += ` AND category = $` + strconv.Itoa(argPos)
		args = append(args, category)
		argPos++
	}

	if difficulty != "" {
		query += ` AND difficulty = $` + strconv.Itoa(argPos)
		args = append(args, difficulty)
		argPos++
	}

	query += ` ORDER BY RANDOM() LIMIT 1`

	var project models.Project
	var techStacksJSON, apisJSON, learningPathsJSON []byte

	err := database.DB.QueryRow(query, args...).Scan(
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
		&project.CreatedAt,
		&project.UpdatedAt,
	)

	if err == sql.ErrNoRows {
		return c.Status(404).JSON(fiber.Map{
			"error": "No projects found matching the criteria",
		})
	}

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch project",
		})
	}

	// Parse JSON fields
	json.Unmarshal(techStacksJSON, &project.TechStacks)
	json.Unmarshal(apisJSON, &project.APIs)
	json.Unmarshal(learningPathsJSON, &project.LearningPaths)

	return c.JSON(project)
}

// GetAllProjects returns all projects with optional filtering
func GetAllProjects(c *fiber.Ctx) error {
	category := c.Query("category")
	difficulty := c.Query("difficulty")
	limit := c.Query("limit", "20")
	offset := c.Query("offset", "0")

	query := `SELECT id, title, description, category, difficulty, time_estimate,
	          tech_stacks, apis, portfolio_score, monetization_tip, learning_paths,
	          created_by, votes, created_at, updated_at
	          FROM projects WHERE 1=1`

	args := []interface{}{}
	argPos := 1

	if category != "" {
		query += ` AND category = $` + strconv.Itoa(argPos)
		args = append(args, category)
		argPos++
	}

	if difficulty != "" {
		query += ` AND difficulty = $` + strconv.Itoa(argPos)
		args = append(args, difficulty)
		argPos++
	}

	query += ` ORDER BY votes DESC, created_at DESC LIMIT $` + strconv.Itoa(argPos) + ` OFFSET $` + strconv.Itoa(argPos+1)
	args = append(args, limit, offset)

	rows, err := database.DB.Query(query, args...)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch projects",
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
			&project.CreatedAt,
			&project.UpdatedAt,
		)

		if err != nil {
			continue
		}

		json.Unmarshal(techStacksJSON, &project.TechStacks)
		json.Unmarshal(apisJSON, &project.APIs)
		json.Unmarshal(learningPathsJSON, &project.LearningPaths)

		projects = append(projects, project)
	}

	return c.JSON(fiber.Map{
		"projects": projects,
		"total":    len(projects),
	})
}

// GetProjectByID returns a single project by ID
func GetProjectByID(c *fiber.Ctx) error {
	id := c.Params("id")

	var project models.Project
	var techStacksJSON, apisJSON, learningPathsJSON []byte

	query := `SELECT id, title, description, category, difficulty, time_estimate,
	          tech_stacks, apis, portfolio_score, monetization_tip, learning_paths,
	          created_by, votes, created_at, updated_at
	          FROM projects WHERE id = $1`

	err := database.DB.QueryRow(query, id).Scan(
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
		&project.CreatedAt,
		&project.UpdatedAt,
	)

	if err == sql.ErrNoRows {
		return c.Status(404).JSON(fiber.Map{
			"error": "Project not found",
		})
	}

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch project",
		})
	}

	json.Unmarshal(techStacksJSON, &project.TechStacks)
	json.Unmarshal(apisJSON, &project.APIs)
	json.Unmarshal(learningPathsJSON, &project.LearningPaths)

	return c.JSON(project)
}

// GetCategories returns all unique categories
func GetCategories(c *fiber.Ctx) error {
	rows, err := database.DB.Query(`SELECT DISTINCT category FROM projects ORDER BY category`)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch categories",
		})
	}
	defer rows.Close()

	categories := []string{}
	for rows.Next() {
		var category string
		if err := rows.Scan(&category); err != nil {
			continue
		}
		categories = append(categories, category)
	}

	return c.JSON(fiber.Map{
		"categories": categories,
	})
}

// CreateProject creates a new project (user-contributed)
func CreateProject(c *fiber.Ctx) error {
	var project models.Project

	if err := c.BodyParser(&project); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	// Validation
	if project.Title == "" || project.Description == "" {
		return c.Status(400).JSON(fiber.Map{
			"error": "Title and description are required",
		})
	}

	// Set source to user_contributed if not specified
	if project.Source == "" {
		project.Source = "user_contributed"
	}

	techStacksJSON, _ := json.Marshal(project.TechStacks)
	apisJSON, _ := json.Marshal(project.APIs)
	learningPathsJSON, _ := json.Marshal(project.LearningPaths)

	query := `INSERT INTO projects (title, description, category, difficulty, time_estimate,
	          tech_stacks, apis, portfolio_score, monetization_tip, learning_paths, created_by, is_ai_generated, source)
	          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
	          RETURNING id, created_at, updated_at, votes`

	err := database.DB.QueryRow(
		query,
		project.Title,
		project.Description,
		project.Category,
		project.Difficulty,
		project.TimeEstimate,
		techStacksJSON,
		apisJSON,
		project.PortfolioScore,
		project.MonetizationTip,
		learningPathsJSON,
		project.CreatedBy,
		project.IsAIGenerated,
		project.Source,
	).Scan(&project.ID, &project.CreatedAt, &project.UpdatedAt, &project.Votes)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to create project",
			"details": err.Error(),
		})
	}

	return c.Status(201).JSON(project)
}

// GetAIGeneratedIdeas returns all AI-generated projects
func GetAIGeneratedIdeas(c *fiber.Ctx) error {
	limit := c.Query("limit", "20")
	offset := c.Query("offset", "0")

	query := `SELECT id, title, description, category, difficulty, time_estimate,
	          tech_stacks, apis, portfolio_score, monetization_tip, learning_paths,
	          created_by, votes, is_ai_generated, source, created_at, updated_at
	          FROM projects WHERE is_ai_generated = true
	          ORDER BY created_at DESC LIMIT $1 OFFSET $2`

	rows, err := database.DB.Query(query, limit, offset)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch AI-generated ideas",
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

		json.Unmarshal(techStacksJSON, &project.TechStacks)
		json.Unmarshal(apisJSON, &project.APIs)
		json.Unmarshal(learningPathsJSON, &project.LearningPaths)

		projects = append(projects, project)
	}

	return c.JSON(fiber.Map{
		"projects": projects,
		"total":    len(projects),
	})
}

// SaveAIGeneratedIdea saves an AI-generated project idea
func SaveAIGeneratedIdea(c *fiber.Ctx) error {
	var project models.Project

	if err := c.BodyParser(&project); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	// Validation
	if project.Title == "" || project.Description == "" {
		return c.Status(400).JSON(fiber.Map{
			"error": "Title and description are required",
		})
	}

	// Mark as AI-generated
	project.IsAIGenerated = true
	project.Source = "ai_generated"

	// Set default values if not provided
	if project.PortfolioScore < 1 || project.PortfolioScore > 10 {
		project.PortfolioScore = 7 // Default score
	}

	techStacksJSON, _ := json.Marshal(project.TechStacks)
	apisJSON, _ := json.Marshal(project.APIs)
	learningPathsJSON, _ := json.Marshal(project.LearningPaths)

	query := `INSERT INTO projects (title, description, category, difficulty, time_estimate,
	          tech_stacks, apis, portfolio_score, monetization_tip, learning_paths, is_ai_generated, source)
	          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
	          RETURNING id, created_at, updated_at, votes`

	err := database.DB.QueryRow(
		query,
		project.Title,
		project.Description,
		project.Category,
		project.Difficulty,
		project.TimeEstimate,
		techStacksJSON,
		apisJSON,
		project.PortfolioScore,
		project.MonetizationTip,
		learningPathsJSON,
		project.IsAIGenerated,
		project.Source,
	).Scan(&project.ID, &project.CreatedAt, &project.UpdatedAt, &project.Votes)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to save AI-generated idea",
			"details": err.Error(),
		})
	}

	return c.Status(201).JSON(project)
}

// DeleteProject deletes a project by ID
func DeleteProject(c *fiber.Ctx) error {
	id := c.Params("id")

	// Check if project exists first
	var exists bool
	checkQuery := `SELECT EXISTS(SELECT 1 FROM projects WHERE id = $1)`
	err := database.DB.QueryRow(checkQuery, id).Scan(&exists)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to check project existence",
		})
	}

	if !exists {
		return c.Status(404).JSON(fiber.Map{
			"error": "Project not found",
		})
	}

	// Delete the project
	deleteQuery := `DELETE FROM projects WHERE id = $1`
	_, err = database.DB.Exec(deleteQuery, id)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to delete project",
			"details": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"message": "Project deleted successfully",
		"id": id,
	})
}
