
package handlers

import (
	"ideasspark-api/database"
	"ideasspark-api/models"


	"github.com/gofiber/fiber/v2"
)

// GetProjectComments gets all comments for a project
func GetProjectComments(c *fiber.Ctx) error {
	projectID := c.Params("id")
	sortBy := c.Query("sort_by", "newest") // newest, oldest, likes

	var orderBy string
	switch sortBy {
	case "oldest":
		orderBy = "c.created_at ASC"
	case "likes":
		orderBy = "c.likes DESC, c.created_at DESC"
	default: // newest
		orderBy = "c.created_at DESC"
	}

	query := `
		SELECT c.id, c.project_id, c.user_id, u.username, c.content, c.parent_id,
		       c.likes, c.created_at, c.updated_at
		FROM comments c
		JOIN users u ON c.user_id = u.id
		WHERE c.project_id = $1
		ORDER BY ` + orderBy

	rows, err := database.DB.Query(query, projectID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to fetch comments"})
	}
	defer rows.Close()

	comments := []models.Comment{}
	for rows.Next() {
		var comment models.Comment
		err := rows.Scan(
			&comment.ID, &comment.ProjectID, &comment.UserID, &comment.Username,
			&comment.Content, &comment.ParentID, &comment.Likes,
			&comment.CreatedAt, &comment.UpdatedAt,
		)
		if err != nil {
			continue
		}
		comments = append(comments, comment)
	}

	return c.JSON(fiber.Map{
		"comments": comments,
		"total":    len(comments),
	})
}

// CreateComment creates a new comment
func CreateComment(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(int)

	var req models.CreateCommentRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	if req.Content == "" {
		return c.Status(400).JSON(fiber.Map{"error": "Comment content is required"})
	}

	// Verify project exists
	var projectExists bool
	err := database.DB.QueryRow("SELECT EXISTS(SELECT 1 FROM projects WHERE id = $1)", req.ProjectID).Scan(&projectExists)
	if err != nil || !projectExists {
		return c.Status(404).JSON(fiber.Map{"error": "Project not found"})
	}

	// If replying to a comment, verify parent exists
	if req.ParentID != nil {
		var parentExists bool
		err := database.DB.QueryRow("SELECT EXISTS(SELECT 1 FROM comments WHERE id = $1)", *req.ParentID).Scan(&parentExists)
		if err != nil || !parentExists {
			return c.Status(404).JSON(fiber.Map{"error": "Parent comment not found"})
		}
	}

	// Insert comment
	var comment models.Comment
	query := `
		INSERT INTO comments (project_id, user_id, content, parent_id)
		VALUES ($1, $2, $3, $4)
		RETURNING id, project_id, user_id, content, parent_id, likes, created_at, updated_at
	`

	err = database.DB.QueryRow(query, req.ProjectID, userID, req.Content, req.ParentID).Scan(
		&comment.ID, &comment.ProjectID, &comment.UserID, &comment.Content,
		&comment.ParentID, &comment.Likes, &comment.CreatedAt, &comment.UpdatedAt,
	)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to create comment"})
	}

	// Get username
	database.DB.QueryRow("SELECT username FROM users WHERE id = $1", userID).Scan(&comment.Username)

	// Update comment count on project
	database.DB.Exec("UPDATE projects SET comments_count = comments_count + 1 WHERE id = $1", req.ProjectID)

	return c.Status(201).JSON(comment)
}

// UpdateComment updates a comment
func UpdateComment(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(int)
	commentID := c.Params("id")

	var req struct {
		Content string `json:"content"`
	}
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	if req.Content == "" {
		return c.Status(400).JSON(fiber.Map{"error": "Comment content is required"})
	}

	// Verify user owns the comment
	var ownerID int
	err := database.DB.QueryRow("SELECT user_id FROM comments WHERE id = $1", commentID).Scan(&ownerID)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Comment not found"})
	}

	if ownerID != userID {
		return c.Status(403).JSON(fiber.Map{"error": "You can only edit your own comments"})
	}

	// Update comment
	query := `
		UPDATE comments
		SET content = $1, updated_at = CURRENT_TIMESTAMP
		WHERE id = $2
		RETURNING id, project_id, user_id, content, parent_id, likes, created_at, updated_at
	`

	var comment models.Comment
	err = database.DB.QueryRow(query, req.Content, commentID).Scan(
		&comment.ID, &comment.ProjectID, &comment.UserID, &comment.Content,
		&comment.ParentID, &comment.Likes, &comment.CreatedAt, &comment.UpdatedAt,
	)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to update comment"})
	}

	// Get username
	database.DB.QueryRow("SELECT username FROM users WHERE id = $1", userID).Scan(&comment.Username)

	return c.JSON(comment)
}

// DeleteComment deletes a comment
func DeleteComment(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(int)
	commentID := c.Params("id")

	// Verify user owns the comment
	var ownerID, projectID int
	err := database.DB.QueryRow("SELECT user_id, project_id FROM comments WHERE id = $1", commentID).Scan(&ownerID, &projectID)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Comment not found"})
	}

	if ownerID != userID {
		return c.Status(403).JSON(fiber.Map{"error": "You can only delete your own comments"})
	}

	// Delete comment (cascade will handle replies and likes)
	_, err = database.DB.Exec("DELETE FROM comments WHERE id = $1", commentID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to delete comment"})
	}

	// Update comment count on project
	database.DB.Exec("UPDATE projects SET comments_count = comments_count - 1 WHERE id = $1", projectID)

	return c.JSON(fiber.Map{"message": "Comment deleted successfully"})
}

// LikeComment toggles like on a comment
func LikeComment(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(int)
	commentID := c.Params("id")

	// Check if already liked
	var likeID int
	err := database.DB.QueryRow(
		"SELECT id FROM comment_likes WHERE comment_id = $1 AND user_id = $2",
		commentID, userID,
	).Scan(&likeID)

	if err == nil {
		// Unlike
		database.DB.Exec("DELETE FROM comment_likes WHERE id = $1", likeID)
		database.DB.Exec("UPDATE comments SET likes = likes - 1 WHERE id = $1", commentID)
		return c.JSON(fiber.Map{"liked": false, "message": "Comment unliked"})
	} else {
		// Like
		database.DB.Exec(
			"INSERT INTO comment_likes (comment_id, user_id) VALUES ($1, $2)",
			commentID, userID,
		)
		database.DB.Exec("UPDATE comments SET likes = likes + 1 WHERE id = $1", commentID)
		return c.JSON(fiber.Map{"liked": true, "message": "Comment liked"})
	}
}

// GetUserLikedComments gets all comment IDs that user has liked
func GetUserLikedComments(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(int)
	projectID := c.Params("id")

	rows, err := database.DB.Query(`
		SELECT cl.comment_id
		FROM comment_likes cl
		JOIN comments c ON cl.comment_id = c.id
		WHERE cl.user_id = $1 AND c.project_id = $2
	`, userID, projectID)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to fetch liked comments"})
	}
	defer rows.Close()

	likedComments := make(map[int]bool)
	for rows.Next() {
		var commentID int
		rows.Scan(&commentID)
		likedComments[commentID] = true
	}

	return c.JSON(fiber.Map{"liked_comments": likedComments})
}
	