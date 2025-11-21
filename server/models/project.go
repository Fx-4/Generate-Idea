package models

import "time"

// Project represents a project idea
type Project struct {
	ID              int         `json:"id"`
	Title           string      `json:"title"`
	Description     string      `json:"description"`
	Category        string      `json:"category"`
	Difficulty      string      `json:"difficulty"` // beginner, intermediate, advanced
	TimeEstimate    string      `json:"time_estimate"` // e.g., "2 days", "1 week", "1 month"
	TechStacks      []TechStack `json:"tech_stacks"` // JSON array of tech stack objects
	APIs            []string    `json:"apis"` // Suggested APIs
	PortfolioScore  int         `json:"portfolio_score"` // 1-10
	MonetizationTip string      `json:"monetization_tip,omitempty"`
	LearningPaths   []string    `json:"learning_paths,omitempty"` // URLs to learning resources
	CreatedBy       *int        `json:"created_by,omitempty"` // User ID (nullable)
	Votes           int         `json:"votes"`
	AverageRating   float64     `json:"average_rating"` // Average rating (1-5 stars)
	RatingsCount    int         `json:"ratings_count"`  // Total number of ratings
	IsAIGenerated   bool        `json:"is_ai_generated"` // True if AI-generated
	Source          string      `json:"source"` // 'curated', 'ai_generated', 'user_contributed'
	CreatedAt       time.Time   `json:"created_at"`
	UpdatedAt       time.Time   `json:"updated_at"`
}

// TechStack represents a technology stack combination
type TechStack struct {
	Frontend string `json:"frontend,omitempty"`
	Backend  string `json:"backend,omitempty"`
	Database string `json:"database,omitempty"`
	Other    string `json:"other,omitempty"`
}

// Favorite represents a user's saved project
type Favorite struct {
	ID        int       `json:"id"`
	UserID    int       `json:"user_id"`
	ProjectID int       `json:"project_id"`
	CreatedAt time.Time `json:"created_at"`
}

// Vote represents a user's vote on a project
type Vote struct {
	ID        int       `json:"id"`
	UserID    int       `json:"user_id"`
	ProjectID int       `json:"project_id"`
	VoteType  string    `json:"vote_type"` // "up" or "down"
	CreatedAt time.Time `json:"created_at"`
}
