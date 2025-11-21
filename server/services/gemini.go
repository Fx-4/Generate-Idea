package services

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
)

type GeminiRequest struct {
	Contents []GeminiContent `json:"contents"`
}

type GeminiContent struct {
	Parts []GeminiPart `json:"parts"`
}

type GeminiPart struct {
	Text string `json:"text"`
}

type GeminiResponse struct {
	Candidates []struct {
		Content struct {
			Parts []struct {
				Text string `json:"text"`
			} `json:"parts"`
		} `json:"content"`
	} `json:"candidates"`
}

// GenerateProjectIdea generates a custom project idea using Gemini AI
func GenerateProjectIdea(skillLevel, techStack, timeAvailable, category, interests string) (string, error) {
	apiKey := os.Getenv("GEMINI_API_KEY")
	if apiKey == "" || apiKey == "YOUR_NEW_API_KEY_HERE" {
		// Return demo/fallback response when no valid API key
		return generateDemoIdea(skillLevel, category, interests), nil
	}

	// Construct the prompt
	prompt := fmt.Sprintf(`You are a senior software engineer helping developers find their next project idea.

Generate a detailed, unique project idea based on these requirements:
- Skill Level: %s
- Preferred Tech Stack: %s
- Time Available: %s
- Category/Domain: %s
- Interests: %s

Please provide the response in the following JSON format (strict JSON only, no markdown):
{
  "title": "Project Title",
  "description": "Detailed description (2-3 sentences)",
  "category": "One of: Web Development, Mobile Development, API Development, CLI Tool, Game Development, Browser Extension, Data Science, Productivity, Blockchain",
  "difficulty": "One of: beginner, intermediate, advanced",
  "time_estimate": "e.g., 2-3 days, 1-2 weeks, 1 month",
  "tech_stacks": [
    {
      "frontend": "Framework name or empty",
      "backend": "Framework/language or empty",
      "database": "Database name or empty",
      "other": "Other tools or empty"
    }
  ],
  "apis": ["API 1", "API 2"],
  "portfolio_score": 7,
  "monetization_tip": "How to monetize this project",
  "learning_paths": ["https://example.com/tutorial1", "https://example.com/tutorial2"]
}

Make sure the project is:
1. Practical and buildable
2. Portfolio-worthy
3. Has real-world use cases
4. Includes monetization potential
5. Matches the user's skill level

Return ONLY valid JSON, no extra text or markdown.`, skillLevel, techStack, timeAvailable, category, interests)

	// Prepare request
	reqBody := GeminiRequest{
		Contents: []GeminiContent{
			{
				Parts: []GeminiPart{
					{Text: prompt},
				},
			},
		},
	}

	jsonData, err := json.Marshal(reqBody)
	if err != nil {
		return "", fmt.Errorf("failed to marshal request: %w", err)
	}

	// Make API call to Gemini
	url := fmt.Sprintf("https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=%s", apiKey)

	resp, err := http.Post(url, "application/json", bytes.NewBuffer(jsonData))
	if err != nil {
		return "", fmt.Errorf("failed to call Gemini API: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("Gemini API error (status %d): %s", resp.StatusCode, string(body))
	}

	// Parse response
	var geminiResp GeminiResponse
	if err := json.NewDecoder(resp.Body).Decode(&geminiResp); err != nil {
		return "", fmt.Errorf("failed to decode response: %w", err)
	}

	if len(geminiResp.Candidates) == 0 || len(geminiResp.Candidates[0].Content.Parts) == 0 {
		return "", fmt.Errorf("no content generated")
	}

	generatedText := geminiResp.Candidates[0].Content.Parts[0].Text

	// Clean up markdown code blocks if present
	generatedText = cleanJSONResponse(generatedText)

	return generatedText, nil
}

// generateDemoIdea returns a demo project idea when API key is not available
func generateDemoIdea(skillLevel, category, interests string) string {
	demoIdeas := map[string]string{
		"Web Development": `{
  "title": "Smart Task Manager with AI Categorization",
  "description": "Build a modern task management app that uses AI to automatically categorize and prioritize your tasks. Features include drag-and-drop interface, deadline reminders, and productivity analytics.",
  "category": "Web Development",
  "difficulty": "intermediate",
  "time_estimate": "1-2 weeks",
  "tech_stacks": [
    {
      "frontend": "React with TypeScript",
      "backend": "Node.js with Express",
      "database": "PostgreSQL",
      "other": "Tailwind CSS, Gemini API"
    }
  ],
  "apis": ["Gemini AI API", "SendGrid for email notifications"],
  "portfolio_score": 8,
  "monetization_tip": "Offer a free tier with 50 tasks limit, then premium plans with unlimited tasks, team collaboration, and advanced AI features at $9.99/month.",
  "learning_paths": ["https://react.dev/learn", "https://nodejs.org/docs/latest/api/", "https://tailwindcss.com/docs"]
}`,
		"Mobile Development": `{
  "title": "Fitness Tracker with Social Features",
  "description": "Create a mobile app that tracks workouts, nutrition, and progress with social sharing capabilities. Users can challenge friends and join community fitness goals.",
  "category": "Mobile Development",
  "difficulty": "intermediate",
  "time_estimate": "2-3 weeks",
  "tech_stacks": [
    {
      "frontend": "React Native",
      "backend": "Firebase",
      "database": "Firestore",
      "other": "Expo, Google Fit API"
    }
  ],
  "apis": ["Google Fit API", "Nutrition API", "Firebase Cloud Messaging"],
  "portfolio_score": 9,
  "monetization_tip": "Freemium model with premium workout plans, personalized coaching, and ad-free experience at $7.99/month.",
  "learning_paths": ["https://reactnative.dev/docs/getting-started", "https://firebase.google.com/docs"]
}`,
		"CLI Tool": `{
  "title": "Git Workflow Automation CLI",
  "description": "A command-line tool that automates common git workflows like creating branches with naming conventions, automated commit messages based on file changes, and PR templates.",
  "category": "CLI Tool",
  "difficulty": "beginner",
  "time_estimate": "3-5 days",
  "tech_stacks": [
    {
      "backend": "Go",
      "other": "Cobra CLI framework"
    }
  ],
  "apis": ["GitHub API for PR creation"],
  "portfolio_score": 7,
  "monetization_tip": "Create a pro version with team templates, CI/CD integration, and sell licenses to companies at $49/year per developer.",
  "learning_paths": ["https://go.dev/doc/tutorial/getting-started", "https://cobra.dev/"]
}`,
	}

	// Get demo idea for category, or default to Web Development
	demoJSON, exists := demoIdeas[category]
	if !exists {
		demoJSON = demoIdeas["Web Development"]
	}

	return demoJSON
}

// cleanJSONResponse removes markdown code blocks from JSON response
func cleanJSONResponse(text string) string {
	// Remove ```json and ``` markers
	if len(text) > 7 && text[:7] == "```json" {
		text = text[7:]
	}
	if len(text) > 3 && text[:3] == "```" {
		text = text[3:]
	}
	if len(text) > 3 && text[len(text)-3:] == "```" {
		text = text[:len(text)-3]
	}

	// Trim whitespace
	return string(bytes.TrimSpace([]byte(text)))
}
