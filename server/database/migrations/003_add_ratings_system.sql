-- Migration: Add ratings system

-- Create user_ratings table
CREATE TABLE IF NOT EXISTS user_ratings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, project_id)
);

-- Add rating columns to projects table
ALTER TABLE projects
ADD COLUMN IF NOT EXISTS average_rating DECIMAL(3,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS ratings_count INTEGER DEFAULT 0;

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_user_ratings_user_id ON user_ratings(user_id);
CREATE INDEX IF NOT EXISTS idx_user_ratings_project_id ON user_ratings(project_id);
CREATE INDEX IF NOT EXISTS idx_projects_average_rating ON projects(average_rating DESC);

-- Trigger to auto-update updated_at on user_ratings
CREATE TRIGGER update_user_ratings_updated_at BEFORE UPDATE ON user_ratings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update project rating statistics
CREATE OR REPLACE FUNCTION update_project_rating_stats()
RETURNS TRIGGER AS $$
BEGIN
    -- Update average_rating and ratings_count for the project
    UPDATE projects
    SET
        average_rating = (
            SELECT COALESCE(AVG(rating), 0)
            FROM user_ratings
            WHERE project_id = COALESCE(NEW.project_id, OLD.project_id)
        ),
        ratings_count = (
            SELECT COUNT(*)
            FROM user_ratings
            WHERE project_id = COALESCE(NEW.project_id, OLD.project_id)
        )
    WHERE id = COALESCE(NEW.project_id, OLD.project_id);

    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update project stats when rating is added/updated/deleted
CREATE TRIGGER update_project_stats_on_rating_insert
    AFTER INSERT ON user_ratings
    FOR EACH ROW EXECUTE FUNCTION update_project_rating_stats();

CREATE TRIGGER update_project_stats_on_rating_update
    AFTER UPDATE ON user_ratings
    FOR EACH ROW EXECUTE FUNCTION update_project_rating_stats();

CREATE TRIGGER update_project_stats_on_rating_delete
    AFTER DELETE ON user_ratings
    FOR EACH ROW EXECUTE FUNCTION update_project_rating_stats();

-- Comments for documentation
COMMENT ON TABLE user_ratings IS 'User ratings for projects (1-5 stars)';
COMMENT ON COLUMN projects.average_rating IS 'Average rating from all user ratings';
COMMENT ON COLUMN projects.ratings_count IS 'Total number of ratings received';
