import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, TrendingUp, Clock, Code, Database, Globe, BookOpen, DollarSign, Sparkles } from 'lucide-react';
import CommentSection from './CommentSection';
import type { Project } from '../types/index';

interface ProjectDetailModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProjectDetailModal({ project, isOpen, onClose }: ProjectDetailModalProps) {
  if (!project) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative bg-card rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
              >
                {/* Header */}
                <div className="sticky top-0 bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground p-6 z-10">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 pr-4">
                      <h2 className="text-3xl font-bold mb-2">{project.title}</h2>
                      <div className="flex items-center gap-4 text-sm text-secondary-foreground/90">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(project.created_at).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          {project.portfolio_score}/10 Portfolio Score
                        </span>
                        <span className="px-3 py-1 bg-foreground/20 rounded-full">
                          {project.difficulty}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={onClose}
                      className="p-2 hover:bg-foreground/10 rounded-lg transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                  {/* Description */}
                  <section className="mb-6">
                    <h3 className="text-xl font-semibold text-foreground mb-3">Description</h3>
                    <p className="text-muted-foreground leading-relaxed">{project.description}</p>
                  </section>

                  {/* Time Estimate */}
                  {project.time_estimate && (
                    <section className="mb-6">
                      <div className="flex items-center gap-2 text-foreground">
                        <Clock className="w-5 h-5 text-secondary" />
                        <span className="font-semibold">Estimated Time:</span>
                        <span>{project.time_estimate}</span>
                      </div>
                    </section>
                  )}

                  {/* Tech Stack */}
                  {project.tech_stacks && project.tech_stacks.length > 0 && (
                    <section className="mb-6">
                      <h3 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
                        <Code className="w-5 h-5 text-secondary" />
                        Tech Stack
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {project.tech_stacks.map((stack, idx) => (
                          <div key={idx} className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg p-4 border border-primary/20">
                            {typeof stack === 'string' ? (
                              <span className="font-medium text-foreground">{stack}</span>
                            ) : (
                              <>
                                {stack.frontend && (
                                  <div className="mb-2">
                                    <span className="text-xs text-muted-foreground">Frontend:</span>
                                    <p className="font-medium text-foreground">{stack.frontend}</p>
                                  </div>
                                )}
                                {stack.backend && (
                                  <div className="mb-2">
                                    <span className="text-xs text-muted-foreground">Backend:</span>
                                    <p className="font-medium text-foreground">{stack.backend}</p>
                                  </div>
                                )}
                                {stack.database && (
                                  <div>
                                    <span className="text-xs text-muted-foreground">Database:</span>
                                    <p className="font-medium text-foreground">{stack.database}</p>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* APIs */}
                  {project.apis && project.apis.length > 0 && (
                    <section className="mb-6">
                      <h3 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
                        <Globe className="w-5 h-5 text-secondary" />
                        APIs & Integrations
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {project.apis.map((api, idx) => (
                          <span
                            key={idx}
                            className="px-4 py-2 bg-gradient-to-r from-accent/10 to-accent/5 text-accent rounded-lg border border-accent/20 font-medium"
                          >
                            {api}
                          </span>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Learning Paths */}
                  {project.learning_paths && project.learning_paths.length > 0 && (
                    <section className="mb-6">
                      <h3 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-secondary" />
                        Learning Resources
                      </h3>
                      <ul className="space-y-2">
                        {project.learning_paths.map((path, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-muted-foreground bg-muted/50 rounded-lg p-3 border border-border"
                          >
                            <span className="text-secondary font-bold mt-0.5">•</span>
                            <span>{path}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Monetization Tip */}
                  {project.monetization_tip && (
                    <section className="mb-6">
                      <h3 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-secondary" />
                        Monetization Strategy
                      </h3>
                      <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-lg p-4 border border-secondary/20">
                        <p className="text-foreground">{project.monetization_tip}</p>
                      </div>
                    </section>
                  )}

                  {/* AI Generated Badge */}
                  {project.is_ai_generated && (
                    <div className="flex items-center justify-center gap-2 mt-6 py-3 bg-secondary/10 rounded-lg border border-secondary/20">
                      <Sparkles className="w-4 h-4 text-secondary" />
                      <span className="text-sm text-foreground font-medium">
                        AI Generated Idea
                      </span>
                    </div>
                  )}

                  {/* Comments Section */}
                  <div className="mt-8 pt-8 border-t border-border">
                    <CommentSection projectId={project.id} />
                  </div>
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-muted border-t border-border p-4">
                  <button
                    onClick={onClose}
                    className="w-full py-3 bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground rounded-lg font-semibold hover:shadow-lg transition-shadow"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
