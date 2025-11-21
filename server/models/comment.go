package models

import "time"

type Comment struct {
	ID        int       `json:"id"`
	ProjectID int       `json:"project_id"`
	UserID    int       `json:"user_id"`
	Username  string    `json:"username"`
	Content   string    `json:"content"`
	ParentID  *int      `json:"parent_id,omitempty"` // For replies
	Likes     int       `json:"likes"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type CreateCommentRequest struct {
	ProjectID int    `json:"project_id"`
	Content   string `json:"content"`
	ParentID  *int   `json:"parent_id,omitempty"`
}

type CommentLike struct {
	ID        int       `json:"id"`
	CommentID int       `json:"comment_id"`
	UserID    int       `json:"user_id"`
	CreatedAt time.Time `json:"created_at"`
}
