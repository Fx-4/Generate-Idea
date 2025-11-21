import { Sparkles, Clock, TrendingUp, DollarSign, BookOpen, Code, Heart, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useFavorites } from '../hooks/useFavorites';
import AIPrompts from './AIPrompts';
import VoteButtons from './VoteButtons';
import StarRating from './StarRating';
import type { Project } from '../types/index';

interface ProjectCardProps {
  project: Project | null;
  loading?: boolean;
}

const shareProject = (project: Project) => {
  const text = `Check out this project idea: ${project.title}\n\n${project.description}`;
  if (navigator.share) {
    navigator.share({ title: project.title, text });
  } else {
    navigator.clipboard.writeText(text);
    alert('Project details copied to clipboard!');
  }
};

const difficultyColors = {
  beginner: 'bg-accent/10 text-accent border-accent/20',
  intermediate: 'bg-secondary/10 text-secondary border-secondary/20',
  advanced: 'bg-destructive/10 text-destructive border-destructive/20',
};

export default function ProjectCard({ project, loading }: ProjectCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();

  // Debug tech stacks
  if (project) {
    console.log('Project data:', project);
    console.log('Tech stacks:', project.tech_stacks);
  }

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-card rounded-2xl shadow-xl p-8 animate-pulse"
      >
        <div className="h-8 bg-muted rounded w-3/4 mb-4"></div>
        <div className="h-4 bg-muted rounded w-full mb-2"></div>
        <div className="h-4 bg-muted rounded w-5/6"></div>
      </motion.div>
    );
  }

  if (!project) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl shadow-xl p-12 text-center"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
        >
          <Sparkles className="w-16 h-16 mx-auto text-primary mb-4" />
        </motion.div>
        <h3 className="text-2xl font-bold text-foreground mb-2">Ready to Spark Some Ideas?</h3>
        <p className="text-muted-foreground">Click the button below to get a random project idea!</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      whileHover={{ y: -5, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}
      className="bg-card rounded-2xl shadow-xl p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h2 className="text-3xl font-bold text-foreground mb-2">{project.title}</h2>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary border border-primary/20">
              {project.category}
            </span>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${difficultyColors[project.difficulty]}`}>
              {project.difficulty}
            </span>
            <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              {project.time_estimate}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-center bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-xl p-4 border border-secondary/20">
          <TrendingUp className="w-6 h-6 text-secondary mb-1" />
          <span className="text-2xl font-bold text-foreground">{project.portfolio_score}</span>
          <span className="text-xs text-muted-foreground">Portfolio Score</span>
        </div>
      </div>

      {/* Description */}
      <p className="text-lg text-foreground leading-relaxed">{project.description}</p>

      {/* Star Rating */}
      <div className="flex items-center gap-4 pt-2 pb-4 border-t border-border">
        <StarRating
          projectId={project.id}
          averageRating={project.average_rating || 0}
          ratingsCount={project.ratings_count || 0}
          interactive={true}
          size="md"
        />
      </div>

      {/* Interactive Buttons */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Vote Buttons */}
        <VoteButtons
          projectId={project.id}
          initialVotes={project.votes || 0}
        />

        {/* Favorite Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => toggleFavorite(project.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all border-2 ${
            isFavorite(project.id)
              ? 'bg-destructive text-destructive-foreground border-destructive shadow-md'
              : 'bg-card text-muted-foreground border-border hover:border-destructive hover:text-destructive'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite(project.id) ? 'fill-current' : ''}`} />
          <span className="text-sm font-medium">
            {isFavorite(project.id) ? 'Saved' : 'Save'}
          </span>
        </motion.button>

        {/* Share Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => shareProject(project)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-md border-2 border-primary"
        >
          <Share2 className="w-4 h-4" />
          <span className="text-sm font-medium">Share</span>
        </motion.button>

        {/* AI Prompts */}
        <div className="ml-auto">
          <AIPrompts project={project} />
        </div>
      </div>

      {/* Tech Stacks */}
      {project.tech_stacks && project.tech_stacks.length > 0 && (
        <div className="space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wide">
            <Code className="w-4 h-4" />
            Tech Stack Options
          </h3>
          <div className="space-y-2">
            {project.tech_stacks.map((stack, idx) => (
              <div key={idx} className="bg-muted/50 rounded-lg p-4 border border-border">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  {stack.frontend && (
                    <div>
                      <span className="font-semibold text-foreground">Frontend:</span>
                      <p className="text-muted-foreground">{stack.frontend}</p>
                    </div>
                  )}
                  {stack.backend && (
                    <div>
                      <span className="font-semibold text-foreground">Backend:</span>
                      <p className="text-muted-foreground">{stack.backend}</p>
                    </div>
                  )}
                  {stack.database && (
                    <div>
                      <span className="font-semibold text-foreground">Database:</span>
                      <p className="text-muted-foreground">{stack.database}</p>
                    </div>
                  )}
                  {stack.other && (
                    <div>
                      <span className="font-semibold text-foreground">Other:</span>
                      <p className="text-muted-foreground">{stack.other}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* APIs */}
      {project.apis && project.apis.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">Suggested APIs</h3>
          <div className="flex flex-wrap gap-2">
            {project.apis.map((api, idx) => (
              <span key={idx} className="inline-flex items-center px-3 py-1 rounded-lg text-sm bg-primary/10 text-primary border border-primary/20">
                {api}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Monetization Tip */}
      {project.monetization_tip && (
        <div className="bg-gradient-to-r from-accent/10 to-accent/5 rounded-lg p-4 border border-accent/20">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-accent mb-2">
            <DollarSign className="w-4 h-4" />
            Monetization Potential
          </h3>
          <p className="text-sm text-foreground">{project.monetization_tip}</p>
        </div>
      )}

      {/* Learning Paths */}
      {project.learning_paths && project.learning_paths.length > 0 && (
        <div className="space-y-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wide">
            <BookOpen className="w-4 h-4" />
            Learning Resources
          </h3>
          <div className="space-y-1">
            {project.learning_paths.map((path, idx) => (
              <a
                key={idx}
                href={path}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-primary hover:text-primary/80 hover:underline"
              >
                {path}
              </a>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
