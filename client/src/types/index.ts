export interface TechStack {
  frontend?: string;
  backend?: string;
  database?: string;
  other?: string;
}

export interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  time_estimate: string;
  tech_stacks: TechStack[];
  apis: string[];
  portfolio_score: number;
  monetization_tip?: string;
  learning_paths?: string[];
  created_by?: number;
  votes: number;
  average_rating?: number;
  ratings_count?: number;
  is_ai_generated?: boolean;
  source?: string;
  created_at: string;
  updated_at: string;
}

export interface FilterOptions {
  category: string;
  difficulty: string;
}
