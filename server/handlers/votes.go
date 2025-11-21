package handlers

import (
	"ideasspark-api/database"

	"github.com/gofiber/fiber/v2"
)

// Vote handles upvoting or downvoting a project
func Vote(c *fiber.Ctx) error {
	userID := c.Locals("userID").(int)

	var req struct {
		ProjectID int    `json:"project_id"`
		VoteType  string `json:"vote_type"` // "up" or "down"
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

	if req.VoteType != "up" && req.VoteType != "down" {
		return c.Status(400).JSON(fiber.Map{
			"error": "Vote type must be 'up' or 'down'",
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

	// Begin transaction
	tx, err := database.DB.Begin()
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to start transaction",
		})
	}
	defer tx.Rollback()

	// Check if user has already voted
	var existingVote string
	err = tx.QueryRow("SELECT vote_type FROM user_votes WHERE user_id = $1 AND project_id = $2", userID, req.ProjectID).Scan(&existingVote)

	if err == nil {
		// User has already voted
		if existingVote == req.VoteType {
			// Same vote type - remove the vote (toggle off)
			_, err = tx.Exec("DELETE FROM user_votes WHERE user_id = $1 AND project_id = $2", userID, req.ProjectID)
			if err != nil {
				return c.Status(500).JSON(fiber.Map{
					"error": "Failed to remove vote",
				})
			}

			// Update project votes count
			voteChange := 0
			if req.VoteType == "up" {
				voteChange = -1
			} else {
				voteChange = 1
			}
			_, err = tx.Exec("UPDATE projects SET votes = votes + $1 WHERE id = $2", voteChange, req.ProjectID)
			if err != nil {
				return c.Status(500).JSON(fiber.Map{
					"error": "Failed to update project votes",
				})
			}

			if err = tx.Commit(); err != nil {
				return c.Status(500).JSON(fiber.Map{
					"error": "Failed to commit transaction",
				})
			}

			return c.JSON(fiber.Map{
				"message":   "Vote removed",
				"vote_type": nil,
			})
		} else {
			// Different vote type - update the vote
			_, err = tx.Exec("UPDATE user_votes SET vote_type = $1 WHERE user_id = $2 AND project_id = $3", req.VoteType, userID, req.ProjectID)
			if err != nil {
				return c.Status(500).JSON(fiber.Map{
					"error": "Failed to update vote",
				})
			}

			// Update project votes count (+2 or -2 since we're changing from opposite vote)
			voteChange := 0
			if req.VoteType == "up" {
				voteChange = 2 // was -1, now +1
			} else {
				voteChange = -2 // was +1, now -1
			}
			_, err = tx.Exec("UPDATE projects SET votes = votes + $1 WHERE id = $2", voteChange, req.ProjectID)
			if err != nil {
				return c.Status(500).JSON(fiber.Map{
					"error": "Failed to update project votes",
				})
			}

			if err = tx.Commit(); err != nil {
				return c.Status(500).JSON(fiber.Map{
					"error": "Failed to commit transaction",
				})
			}

			return c.JSON(fiber.Map{
				"message":   "Vote updated",
				"vote_type": req.VoteType,
			})
		}
	}

	// User hasn't voted yet - insert new vote
	_, err = tx.Exec("INSERT INTO user_votes (user_id, project_id, vote_type) VALUES ($1, $2, $3)", userID, req.ProjectID, req.VoteType)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to add vote",
		})
	}

	// Update project votes count
	voteChange := 0
	if req.VoteType == "up" {
		voteChange = 1
	} else {
		voteChange = -1
	}
	_, err = tx.Exec("UPDATE projects SET votes = votes + $1 WHERE id = $2", voteChange, req.ProjectID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to update project votes",
		})
	}

	if err = tx.Commit(); err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to commit transaction",
		})
	}

	return c.Status(201).JSON(fiber.Map{
		"message":   "Vote added",
		"vote_type": req.VoteType,
	})
}

// GetUserVotes returns all votes for the current user
func GetUserVotes(c *fiber.Ctx) error {
	userID := c.Locals("userID").(int)

	query := `SELECT project_id, vote_type FROM user_votes WHERE user_id = $1`

	rows, err := database.DB.Query(query, userID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch votes",
		})
	}
	defer rows.Close()

	votes := make(map[int]string)
	for rows.Next() {
		var projectID int
		var voteType string
		if err := rows.Scan(&projectID, &voteType); err != nil {
			continue
		}
		votes[projectID] = voteType
	}

	return c.JSON(fiber.Map{
		"votes": votes,
	})
}
