package routes

import (
	"ideasspark-api/handlers"
	"ideasspark-api/middleware"

	"github.com/gofiber/fiber/v2"
)

// Setup configures all API routes
func Setup(app *fiber.App) {
	api := app.Group("/api")

	// Auth routes (public)
	auth := api.Group("/auth")
	auth.Post("/register", handlers.Register)
	auth.Post("/login", handlers.Login)
	auth.Get("/me", middleware.AuthRequired, handlers.GetCurrentUser)

	// Project routes
	projects := api.Group("/projects")
	projects.Get("/random", handlers.GetRandomProject)        // GET /api/projects/random?category=Web&difficulty=beginner
	projects.Get("/categories", handlers.GetCategories)        // GET /api/projects/categories
	projects.Get("/ai-generated", handlers.GetAIGeneratedIdeas) // GET /api/projects/ai-generated?limit=20&offset=0
	projects.Get("/search", handlers.SearchProjects)          // GET /api/projects/search?keyword=chat&category=Web&sort_by=votes
	projects.Get("/top-rated", handlers.GetTopRatedProjects)  // GET /api/projects/top-rated?limit=10
	projects.Get("/trending", handlers.GetTrendingProjects)   // GET /api/projects/trending?limit=10&days=7
	projects.Get("/", handlers.GetAllProjects)                // GET /api/projects?category=Web&difficulty=beginner&limit=20&offset=0
	projects.Get("/:id", handlers.GetProjectByID)             // GET /api/projects/1
	projects.Post("/", handlers.CreateProject)                // POST /api/projects
	projects.Post("/ai-save", handlers.SaveAIGeneratedIdea)   // POST /api/projects/ai-save
	projects.Delete("/:id", handlers.DeleteProject)           // DELETE /api/projects/1

	// Favorites routes (require authentication)
	favorites := api.Group("/favorites")
	favorites.Use(middleware.AuthRequired)
	favorites.Get("/", handlers.GetUserFavorites)      // GET /api/favorites
	favorites.Post("/", handlers.AddFavorite)          // POST /api/favorites
	favorites.Delete("/:id", handlers.RemoveFavorite)  // DELETE /api/favorites/:id

	// Voting routes (require authentication)
	votes := api.Group("/votes")
	votes.Use(middleware.AuthRequired)
	votes.Get("/", handlers.GetUserVotes)              // GET /api/votes
	votes.Post("/", handlers.Vote)                     // POST /api/votes

	// Rating routes
	ratings := api.Group("/ratings")
	ratings.Get("/projects/:id", handlers.GetProjectRatings)  // GET /api/ratings/projects/:id (public)
	ratings.Get("/top", handlers.GetTopRatedProjectsByRating) // GET /api/ratings/top?limit=10&min_ratings=3 (public)

	// User-specific rating routes (require authentication)
	ratings.Use(middleware.AuthRequired)
	ratings.Post("/", handlers.RateProject)                    // POST /api/ratings
	ratings.Get("/me", handlers.GetUserRatings)                // GET /api/ratings/me
	ratings.Delete("/:project_id", handlers.RemoveRating)      // DELETE /api/ratings/:project_id

	// AI routes
	ai := api.Group("/ai")
	ai.Post("/generate", handlers.GenerateIdea)              // POST /api/ai/generate
	ai.Post("/generate-and-save", handlers.GenerateAndSaveIdea) // POST /api/ai/generate-and-save

	// Stats routes
	stats := api.Group("/stats")
	stats.Get("/global", handlers.GetGlobalStats)           // GET /api/stats/global
	stats.Get("/leaderboard", handlers.GetLeaderboard)      // GET /api/stats/leaderboard?metric=votes_received&limit=10

	// User-specific stats (require authentication)
	stats.Get("/me", middleware.AuthRequired, handlers.GetUserStats)       // GET /api/stats/me
	stats.Get("/activity", middleware.AuthRequired, handlers.GetUserActivity) // GET /api/stats/activity?limit=20

	// Comment routes
	comments := api.Group("/comments")
	comments.Get("/projects/:id", handlers.GetProjectComments)                      // GET /api/comments/projects/:id?sort_by=newest
	comments.Get("/projects/:id/liked", middleware.AuthRequired, handlers.GetUserLikedComments) // GET /api/comments/projects/:id/liked

	// Comment actions (require authentication)
	comments.Use(middleware.AuthRequired)
	comments.Post("/", handlers.CreateComment)                // POST /api/comments
	comments.Put("/:id", handlers.UpdateComment)              // PUT /api/comments/:id
	comments.Delete("/:id", handlers.DeleteComment)           // DELETE /api/comments/:id
	comments.Post("/:id/like", handlers.LikeComment)          // POST /api/comments/:id/like
}
