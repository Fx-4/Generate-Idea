import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { History as HistoryIcon, Sparkles, Calendar, TrendingUp, Loader2, Heart, Zap, Trash2, Search, X as XIcon, SlidersHorizontal, Compass } from 'lucide-react';
import { projectsApi } from '../services/api';
import { useFavorites } from '../hooks/useFavorites';
import ProjectDetailModal from '../components/ProjectDetailModal';
import NavigationHeader from '../components/NavigationHeader';
import type { Project } from '../types/index';

type TabType = 'all' | 'favorites' | 'ai';

export default function History() {
  const [aiProjects, setAiProjects] = useState<Project[]>([]);
  const [favoriteProjects, setFavoriteProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [deletingIds, setDeletingIds] = useState<Set<number>>(new Set());
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'score' | 'title'>('date');
  const [showFilters, setShowFilters] = useState(false);
  const { favorites, toggleFavorite } = useFavorites();

  useEffect(() => {
    loadAllProjects();
  }, [favorites]);

  const loadAllProjects = async () => {
    setLoading(true);
    try {
      // Load AI-generated ideas
      const aiData = await projectsApi.getAIGeneratedIdeas({ limit: 100 });
      setAiProjects(aiData.projects);

      // Load favorite projects
      if (favorites.length > 0) {
        const favoriteData = await Promise.all(
          favorites.map(id => projectsApi.getProjectById(id).catch(() => null))
        );
        setFavoriteProjects(favoriteData.filter((p): p is Project => p !== null));
      } else {
        setFavoriteProjects([]);
      }

      setError(null);
    } catch (err) {
      console.error('Failed to load projects:', err);
      setError('Failed to load your saved ideas. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleProjectClick = (project: Project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedProject(null);
  };

  const handleDelete = async (projectId: number, projectTitle: string) => {
    // Show confirmation dialog
    const confirmed = window.confirm(
      `Are you sure you want to delete "${projectTitle}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    // Add to deleting set
    setDeletingIds(prev => new Set(prev).add(projectId));

    try {
      await projectsApi.deleteProject(projectId);

      // Remove from AI projects list
      setAiProjects(prev => prev.filter(p => p.id !== projectId));

      // Remove from favorites list
      setFavoriteProjects(prev => prev.filter(p => p.id !== projectId));

      // Remove from favorites if it's favorited
      if (favorites.includes(projectId)) {
        toggleFavorite(projectId);
      }
    } catch (err) {
      console.error('Failed to delete project:', err);
      setError('Failed to delete idea. Please try again.');
    } finally {
      // Remove from deleting set
      setDeletingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(projectId);
        return newSet;
      });
    }
  };

  const getDisplayProjects = (): Project[] => {
    // Get base projects based on active tab
    let projects: Project[] = [];
    switch (activeTab) {
      case 'favorites':
        projects = favoriteProjects;
        break;
      case 'ai':
        projects = aiProjects;
        break;
      case 'all':
      default:
        // Combine and deduplicate by ID
        const allProjects = [...aiProjects, ...favoriteProjects];
        projects = Array.from(
          new Map(allProjects.map(p => [p.id, p])).values()
        );
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      projects = projects.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );
    }

    // Apply category filter
    if (filterCategory) {
      projects = projects.filter(p => p.category === filterCategory);
    }

    // Apply difficulty filter
    if (filterDifficulty) {
      projects = projects.filter(p => p.difficulty === filterDifficulty);
    }

    // Apply sorting
    projects = [...projects].sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return b.portfolio_score - a.portfolio_score;
        case 'title':
          return a.title.localeCompare(b.title);
        case 'date':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return projects;
  };

  const displayProjects = getDisplayProjects();

  // Get unique categories from all projects
  const getUniqueCategories = (): string[] => {
    const allProjects = [...aiProjects, ...favoriteProjects];
    const categories = allProjects.map(p => p.category);
    return Array.from(new Set(categories)).sort();
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterCategory('');
    setFilterDifficulty('');
    setSortBy('date');
  };

  const hasActiveFilters = searchQuery || filterCategory || filterDifficulty || sortBy !== 'date';

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your saved ideas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader
        title="My Saved Ideas"
        subtitle={`${displayProjects.length} ${displayProjects.length === 1 ? 'idea' : 'ideas'} saved`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
          {/* Tabs Section - Moved here */}
          <div className="bg-card rounded-xl shadow-sm border border-border p-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-secondary to-primary p-3 rounded-xl">
                <HistoryIcon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold text-foreground">Filter by Type</h2>
              </div>
            </div>

          {/* Tabs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === 'all'
                  ? 'bg-gradient-to-r from-secondary to-primary text-white shadow-md'
                  : 'bg-card text-foreground hover:bg-muted'
              }`}
            >
              <Zap className="w-4 h-4 inline mr-1" />
              All ({aiProjects.length + favoriteProjects.length})
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === 'favorites'
                  ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-md'
                  : 'bg-card text-foreground hover:bg-muted'
              }`}
            >
              <Heart className="w-4 h-4 inline mr-1" />
              Favorites ({favoriteProjects.length})
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === 'ai'
                  ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-md'
                  : 'bg-card text-foreground hover:bg-muted'
              }`}
            >
              <Sparkles className="w-4 h-4 inline mr-1" />
              AI Generated ({aiProjects.length})
            </button>
          </div>

          {/* Search and Filter Bar */}
          <div className="mt-6 space-y-4">
            {/* Search Bar */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by title, description, or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-card text-foreground"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <XIcon className="w-5 h-5" />
                  </button>
                )}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg border transition-all ${
                  showFilters
                    ? 'bg-primary/10 text-primary border-primary'
                    : 'bg-card text-foreground border-border hover:bg-muted'
                }`}
              >
                <SlidersHorizontal className="w-5 h-5" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-1 w-2 h-2 bg-primary rounded-full"></span>
                )}
              </button>
            </div>

            {/* Filter Dropdowns */}
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-muted/50 rounded-lg p-4 border border-border"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Category</label>
                    <select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-card text-foreground"
                    >
                      <option value="">All Categories</option>
                      {getUniqueCategories().map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Difficulty</label>
                    <select
                      value={filterDifficulty}
                      onChange={(e) => setFilterDifficulty(e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-card text-foreground"
                    >
                      <option value="">All Levels</option>
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Sort By</label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as 'date' | 'score' | 'title')}
                      className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-card text-foreground"
                    >
                      <option value="date">Date (Newest)</option>
                      <option value="score">Portfolio Score</option>
                      <option value="title">Title (A-Z)</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={clearFilters}
                      disabled={!hasActiveFilters}
                      className="w-full px-4 py-2 bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
          </div>

        {/* Content */}
        {error && (
          <div className="bg-destructive/10 border border-destructive rounded-lg p-4 mb-6">
            <p className="text-destructive">{error}</p>
          </div>
        )}

        {displayProjects.length === 0 && !error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <Sparkles className="w-16 h-16 text-muted mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              No saved ideas yet
            </h2>
            <p className="text-muted-foreground mb-6">
              Generate and save your first AI idea to see it here!
            </p>
            <motion.a
              href="/"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-block px-6 py-3 bg-gradient-to-r from-secondary to-primary text-white rounded-xl font-semibold hover:shadow-lg transition-shadow"
            >
              Generate Your First Idea
            </motion.a>
          </motion.div>
        )}

        {displayProjects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-card rounded-xl shadow-md hover:shadow-xl transition-all border border-border overflow-hidden cursor-pointer"
                onClick={() => handleProjectClick(project)}
              >
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-foreground mb-1">
                        {project.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        {new Date(project.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 px-2 py-1 bg-secondary/10 text-secondary rounded-full text-xs font-medium">
                      <Sparkles className="w-3 h-3" />
                      AI
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-foreground mb-4 line-clamp-3">
                    {project.description}
                  </p>

                  {/* Tech Stack */}
                  {project.tech_stacks && project.tech_stacks.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-xs font-semibold text-muted-foreground mb-2">Tech Stack:</h4>
                      <div className="flex flex-wrap gap-1">
                        {project.tech_stacks.slice(0, 3).map((stack, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-primary/10 text-primary rounded text-xs"
                          >
                            {typeof stack === 'string' ? stack : stack.frontend || stack.backend || 'Tech'}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        {project.portfolio_score}/10
                      </span>
                      <span className="px-2 py-1 bg-muted rounded">
                        {project.difficulty}
                      </span>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(project.id, project.title);
                      }}
                      disabled={deletingIds.has(project.id)}
                      className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Delete idea"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
        </div>
      </div>

      {/* Project Detail Modal */}
      <ProjectDetailModal
        project={selectedProject}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}
