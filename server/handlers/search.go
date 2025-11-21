package handlers

import (
	"encoding/json"
	"fmt"
	"ideasspark-api/database"
	"ideasspark-api/models"
	"strconv"
	"strings"

	"github.com/gofiber/fiber/v2"
)

// SearchProjects provides advanced search and filtering for projects
func SearchProjects(c *fiber.Ctx) error {
	// Query parameters
	keyword := c.Query("keyword", "")          // Search in title and description
	category := c.Query("category", "")        // Filter by category
	difficulty := c.Query("difficulty", "")    // Filter by difficulty
	techStack := c.Query("tech_stack", "")     // Filter by tech stack (partial match)
	minScore := c.Query("min_score", "")       // Min portfolio score
	maxScore := c.Query("max_score", "")       // Max portfolio score
	isAIGenerated := c.Query("ai_generated", "") // Filter AI-generated projects
	sortBy := c.Query("sort_by", "votes")      // Sort by: votes, created_at, portfolio_score, title
	sortOrder := c.Query("sort_order", "desc") // asc or desc
	limit := c.Query("limit", "20")
	offset := c.Query("offset", "0")

	// Build dynamic query
	query := `SELECT id, title, description, category, difficulty, time_estimate,
	          tech_stacks, apis, portfolio_score, monetization_tip, learning_paths,
	          created_by, votes, is_ai_generated, source, created_at, updated_at
	          FROM projects WHERE 1=1`

	args := []interface{}{}
	argPos := 1

	// Keyword search (case-insensitive search in title and description)
	if keyword != "" {
		query += fmt.Sprintf(` AND (LOWER(title) LIKE $%d OR LOWER(description) LIKE $%d)`, argPos, argPos)
		args = append(args, "%"+strings.ToLower(keyword)+"%")
		argPos++
	}

	// Category filter
	if category != "" {
		query += fmt.Sprintf(` AND category = $%d`, argPos)
		args = append(args, category)
		argPos++
	}

	// Difficulty filter
	if difficulty != "" {
		query += fmt.Sprintf(` AND difficulty = $%d`, argPos)
		args = append(args, difficulty)
		argPos++
	}

	// Tech stack filter (search in JSON array)
	if techStack != "" {
		query += fmt.Sprintf(` AND LOWER(tech_stacks::text) LIKE $%d`, argPos)
		args = append(args, "%"+strings.ToLower(techStack)+"%")
		argPos++
	}

	// Portfolio score range
	if minScore != "" {
		query += fmt.Sprintf(` AND portfolio_score >= $%d`, argPos)
		args = append(args, minScore)
		argPos++
	}

	if maxScore != "" {
		query += fmt.Sprintf(` AND portfolio_score <= $%d`, argPos)
		args = append(args, maxScore)
		argPos++
	}

	// AI-generated filter
	if isAIGenerated != "" {
		aiFilter := isAIGenerated == "true" || isAIGenerated == "1"
		query += fmt.Sprintf(` AND is_ai_generated = $%d`, argPos)
		args = append(args, aiFilter)
		argPos++
	}

	// Sorting
	validSortFields := map[string]bool{
		"votes":           true,
		"created_at":      true,
		"portfolio_score": true,
		"title":           true,
		"updated_at":      true,
	}

	if !validSortFields[sortBy] {
		sortBy = "votes"
	}

	if sortOrder != "asc" && sortOrder != "desc" {
		sortOrder = "desc"
	}

	query += fmt.Sprintf(` ORDER BY %s %s`, sortBy, strings.ToUpper(sortOrder))

	// Pagination
	query += fmt.Sprintf(` LIMIT $%d OFFSET $%d`, argPos, argPos+1)
	args = append(args, limit, offset)

	// Execute query
	rows, err := database.DB.Query(query, args...)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error":   "Failed to search projects",
			"details": err.Error(),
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

	// Get total count for pagination
	countQuery := `SELECT COUNT(*) FROM projects WHERE 1=1`
	countArgs := []interface{}{}
	countArgPos := 1

	if keyword != "" {
		countQuery += fmt.Sprintf(` AND (LOWER(title) LIKE $%d OR LOWER(description) LIKE $%d)`, countArgPos, countArgPos)
		countArgs = append(countArgs, "%"+strings.ToLower(keyword)+"%")
		countArgPos++
	}

	if category != "" {
		countQuery += fmt.Sprintf(` AND category = $%d`, countArgPos)
		countArgs = append(countArgs, category)
		countArgPos++
	}

	if difficulty != "" {
		countQuery += fmt.Sprintf(` AND difficulty = $%d`, countArgPos)
		countArgs = append(countArgs, difficulty)
		countArgPos++
	}

	if techStack != "" {
		countQuery += fmt.Sprintf(` AND LOWER(tech_stacks::text) LIKE $%d`, countArgPos)
		countArgs = append(countArgs, "%"+strings.ToLower(techStack)+"%")
		countArgPos++
	}

	if minScore != "" {
		countQuery += fmt.Sprintf(` AND portfolio_score >= $%d`, countArgPos)
		countArgs = append(countArgs, minScore)
		countArgPos++
	}

	if maxScore != "" {
		countQuery += fmt.Sprintf(` AND portfolio_score <= $%d`, countArgPos)
		countArgs = append(countArgs, maxScore)
		countArgPos++
	}

	if isAIGenerated != "" {
		aiFilter := isAIGenerated == "true" || isAIGenerated == "1"
		countQuery += fmt.Sprintf(` AND is_ai_generated = $%d`, countArgPos)
		countArgs = append(countArgs, aiFilter)
		countArgPos++
	}

	var totalCount int
	err = database.DB.QueryRow(countQuery, countArgs...).Scan(&totalCount)
	if err != nil {
		totalCount = len(projects)
	}

	limitInt, _ := strconv.Atoi(limit)
	offsetInt, _ := strconv.Atoi(offset)
	totalPages := (totalCount + limitInt - 1) / limitInt
	currentPage := (offsetInt / limitInt) + 1

	return c.JSON(fiber.Map{
		"projects":     projects,
		"total":        totalCount,
		"limit":        limitInt,
		"offset":       offsetInt,
		"current_page": currentPage,
		"total_pages":  totalPages,
	})
}

// GetTopRatedProjects returns projects with highest portfolio scores
func GetTopRatedProjects(c *fiber.Ctx) error {
	limit := c.Query("limit", "10")

	query := `SELECT id, title, description, category, difficulty, time_estimate,
	          tech_stacks, apis, portfolio_score, monetization_tip, learning_paths,
	          created_by, votes, is_ai_generated, source, created_at, updated_at
	          FROM projects
	          WHERE portfolio_score IS NOT NULL
	          ORDER BY portfolio_score DESC, votes DESC
	          LIMIT $1`

	rows, err := database.DB.Query(query, limit)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch top-rated projects",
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

// GetTrendingProjects returns projects with most votes in recent time
func GetTrendingProjects(c *fiber.Ctx) error {
	limit := c.Query("limit", "10")
	days := c.Query("days", "7") // Default: last 7 days

	query := `SELECT id, title, description, category, difficulty, time_estimate,
	          tech_stacks, apis, portfolio_score, monetization_tip, learning_paths,
	          created_by, votes, is_ai_generated, source, created_at, updated_at
	          FROM projects
	          WHERE created_at >= NOW() - INTERVAL '` + days + ` days'
	          ORDER BY votes DESC, created_at DESC
	          LIMIT $1`

	rows, err := database.DB.Query(query, limit)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch trending projects",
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
