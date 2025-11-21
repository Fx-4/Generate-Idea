import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Search, X as XIcon, SlidersHorizontal, Calendar, TrendingUp, Loader2, Sparkles, Heart } from 'lucide-react';
import { projectsApi } from '../services/api';
import { useFavorites } from '../hooks/useFavorites';
import ProjectDetailModal from '../components/ProjectDetailModal';
import NavigationHeader from '../components/NavigationHeader';
import type { Project } from '../types/index';

export default function Browse() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('');
  const [sortBy, setSortBy] = useState<'votes' | 'date' | 'score' | 'title'>('votes');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { favorites, toggleFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const data = await projectsApi.getAllProjects({ limit: 100 });
      setProjects(data.projects);
      setError(null);
    } catch (err) {
      console.error('Failed to load projects:', err);
      setError('Failed to load projects. Please try again.');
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

  const getDisplayProjects = (): Project[] => {
    let filteredProjects = [...projects];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filteredProjects = filteredProjects.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );
    }

    // Apply category filter
    if (filterCategory) {
      filteredProjects = filteredProjects.filter(p => p.category === filterCategory);
    }

    // Apply difficulty filter
    if (filterDifficulty) {
      filteredProjects = filteredProjects.filter(p => p.difficulty === filterDifficulty);
    }

    // Apply sorting
    filteredProjects.sort((a, b) => {
      switch (sortBy) {
        case 'votes':
          return (b.votes || 0) - (a.votes || 0);
        case 'score':
          return b.portfolio_score - a.portfolio_score;
        case 'title':
          return a.title.localeCompare(b.title);
        case 'date':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return filteredProjects;
  };

  const displayProjects = getDisplayProjects();

  const getUniqueCategories = (): string[] => {
    const categories = projects.map(p => p.category);
    return Array.from(new Set(categories)).sort();
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterCategory('');
    setFilterDifficulty('');
    setSortBy('votes');
  };

  const hasActiveFilters = searchQuery || filterCategory || filterDifficulty || sortBy !== 'votes';

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader
        title="Browse Projects"
        subtitle={`${displayProjects.length} ${displayProjects.length === 1 ? 'project' : 'projects'} available`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">

        {/* Search and Filter Bar */}
        <div className="space-y-4">
            {/* Search Bar */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search projects by title, description, or category..."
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
                      onChange={(e) => setSortBy(e.target.value as 'votes' | 'date' | 'score' | 'title')}
                      className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-card text-foreground"
                    >
                      <option value="votes">Most Popular</option>
                      <option value="date">Newest First</option>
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
        <div>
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
            <Compass className="w-16 h-16 text-muted mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              No projects found
            </h2>
            <p className="text-muted-foreground mb-6">
              Try adjusting your filters or search query
            </p>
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
                className="bg-card rounded-xl shadow-md hover:shadow-xl transition-all border border-border overflow-hidden cursor-pointer group"
                onClick={() => handleProjectClick(project)}
              >
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                        {project.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        {new Date(project.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(project.id);
                      }}
                      className={`p-2 rounded-lg transition-colors ${
                        isFavorite(project.id)
                          ? 'bg-destructive/10 text-destructive'
                          : 'bg-muted text-muted-foreground hover:text-destructive hover:bg-destructive/10'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFavorite(project.id) ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  {/* Category & Difficulty */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
                      {project.category}
                    </span>
                    <span className="px-2 py-1 bg-muted text-muted-foreground rounded text-xs">
                      {project.difficulty}
                    </span>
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
                            className="px-2 py-1 bg-secondary/10 text-secondary rounded text-xs"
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
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        {project.votes || 0} votes
                      </span>
                    </div>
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
