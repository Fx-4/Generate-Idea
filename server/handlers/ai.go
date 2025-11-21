package handlers

import (
	"encoding/json"
	"ideasspark-api/database"
	"ideasspark-api/models"
	"ideasspark-api/services"

	"github.com/gofiber/fiber/v2"
)

type GenerateIdeaRequest struct {
	SkillLevel    string `json:"skill_level"`    // beginner, intermediate, advanced
	TechStack     string `json:"tech_stack"`     // e.g., "React, Node.js, MongoDB"
	TimeAvailable string `json:"time_available"` // e.g., "1 week", "1 month"
	Category      string `json:"category"`       // Web Development, Mobile, etc.
	Interests     string `json:"interests"`      // e.g., "finance, automation, gaming"
}

// GenerateIdea generates a custom project idea using AI
func GenerateIdea(c *fiber.Ctx) error {
	var req GenerateIdeaRequest

	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	// Set defaults if not provided
	if req.SkillLevel == "" {
		req.SkillLevel = "intermediate"
	}
	if req.TechStack == "" {
		req.TechStack = "Any modern stack"
	}
	if req.TimeAvailable == "" {
		req.TimeAvailable = "1-2 weeks"
	}
	if req.Category == "" {
		req.Category = "Web Development"
	}
	if req.Interests == "" {
		req.Interests = "building useful tools"
	}

	// Generate idea using Gemini
	ideaJSON, err := services.GenerateProjectIdea(
		req.SkillLevel,
		req.TechStack,
		req.TimeAvailable,
		req.Category,
		req.Interests,
	)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error":   "Failed to generate idea",
			"details": err.Error(),
		})
	}

	// Parse the generated JSON
	var project models.Project
	if err := json.Unmarshal([]byte(ideaJSON), &project); err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error":   "Failed to parse generated idea",
			"details": err.Error(),
			"raw":     ideaJSON,
		})
	}

	// Return the generated project idea (without saving to DB yet)
	return c.JSON(fiber.Map{
		"success": true,
		"project": project,
		"message": "AI-generated project idea created successfully",
	})
}

// GenerateAndSaveIdea generates and saves an AI project idea to the database
func GenerateAndSaveIdea(c *fiber.Ctx) error {
	var req GenerateIdeaRequest

	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	// Set defaults
	if req.SkillLevel == "" {
		req.SkillLevel = "intermediate"
	}
	if req.TechStack == "" {
		req.TechStack = "Any modern stack"
	}
	if req.TimeAvailable == "" {
		req.TimeAvailable = "1-2 weeks"
	}
	if req.Category == "" {
		req.Category = "Web Development"
	}
	if req.Interests == "" {
		req.Interests = "building useful tools"
	}

	// Generate idea
	ideaJSON, err := services.GenerateProjectIdea(
		req.SkillLevel,
		req.TechStack,
		req.TimeAvailable,
		req.Category,
		req.Interests,
	)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error":   "Failed to generate idea",
			"details": err.Error(),
		})
	}

	// Parse JSON
	var project models.Project
	if err := json.Unmarshal([]byte(ideaJSON), &project); err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error":   "Failed to parse generated idea",
			"details": err.Error(),
			"raw":     ideaJSON,
		})
	}

	// Mark as AI-generated
	project.IsAIGenerated = true
	project.Source = "ai_generated"

	// Save to database
	techStacksJSON, _ := json.Marshal(project.TechStacks)
	apisJSON, _ := json.Marshal(project.APIs)
	learningPathsJSON, _ := json.Marshal(project.LearningPaths)

	query := `INSERT INTO projects (title, description, category, difficulty, time_estimate,
	          tech_stacks, apis, portfolio_score, monetization_tip, learning_paths, is_ai_generated, source)
	          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
	          RETURNING id, created_at, updated_at, votes`

	err = database.DB.QueryRow(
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
			"error":   "Failed to save generated idea",
			"details": err.Error(),
		})
	}

	return c.Status(201).JSON(fiber.Map{
		"success": true,
		"project": project,
		"message": "AI-generated project idea saved successfully",
	})
}
