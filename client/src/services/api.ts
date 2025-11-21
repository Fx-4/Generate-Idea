import axios from 'axios';
import type { Project } from '../types/index';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const projectsApi = {
  // Get random project
  getRandomProject: async (filters?: { category?: string; difficulty?: string }) => {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.difficulty) params.append('difficulty', filters.difficulty);

    const response = await api.get<Project>(`/projects/random?${params.toString()}`);
    return response.data;
  },

  // Get all projects
  getAllProjects: async (filters?: { category?: string; difficulty?: string; limit?: number; offset?: number }) => {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.difficulty) params.append('difficulty', filters.difficulty);
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.offset) params.append('offset', filters.offset.toString());

    const response = await api.get<{ projects: Project[]; total: number }>(`/projects?${params.toString()}`);
    return response.data;
  },

  // Get project by ID
  getProjectById: async (id: number) => {
    const response = await api.get<Project>(`/projects/${id}`);
    return response.data;
  },

  // Get categories
  getCategories: async () => {
    const response = await api.get<{ categories: string[] }>('/projects/categories');
    return response.data.categories;
  },

  // Create project
  createProject: async (project: Partial<Project>) => {
    const response = await api.post<Project>('/projects', project);
    return response.data;
  },

  // Save AI-generated idea
  saveAIGeneratedIdea: async (project: Partial<Project>) => {
    const response = await api.post<Project>('/projects/ai-save', project);
    return response.data;
  },

  // Get AI-generated ideas
  getAIGeneratedIdeas: async (filters?: { limit?: number; offset?: number }) => {
    const params = new URLSearchParams();
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.offset) params.append('offset', filters.offset.toString());

    const response = await api.get<{ projects: Project[]; total: number }>(`/projects/ai-generated?${params.toString()}`);
    return response.data;
  },

  // Delete project
  deleteProject: async (id: number) => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },
};

// Auth API
export interface User {
  id: number;
  email: string;
  username: string;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface RegisterData {
  email: string;
  username: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export const authApi = {
  // Register new user
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  // Login user
  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  // Get current user
  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>('/auth/me');
    return response.data;
  },
};

// Favorites API
export const favoritesApi = {
  // Get user favorites
  getUserFavorites: async () => {
    const response = await api.get('/favorites');
    return response.data;
  },

  // Add project to favorites
  addFavorite: async (projectId: number) => {
    const response = await api.post('/favorites', { project_id: projectId });
    return response.data;
  },

  // Remove project from favorites
  removeFavorite: async (projectId: number) => {
    const response = await api.delete(`/favorites/${projectId}`);
    return response.data;
  },
};

// Votes API
export const votesApi = {
  // Get user votes
  getUserVotes: async () => {
    const response = await api.get<{ votes: Record<number, string> }>('/votes');
    return response.data.votes;
  },

  // Vote on a project
  vote: async (projectId: number, voteType: 'up' | 'down') => {
    const response = await api.post('/votes', { project_id: projectId, vote_type: voteType });
    return response.data;
  },
};

// Ratings API
export const ratingsApi = {
  // Get user ratings
  getUserRatings: async () => {
    const response = await api.get('/ratings/me');
    return response.data;
  },

  // Rate a project
  rateProject: async (projectId: number, rating: number) => {
    const response = await api.post('/ratings', { project_id: projectId, rating });
    return response.data;
  },

  // Get project ratings
  getProjectRatings: async (projectId: number) => {
    const response = await api.get(`/ratings/projects/${projectId}`);
    return response.data;
  },

  // Remove rating
  removeRating: async (projectId: number) => {
    const response = await api.delete(`/ratings/${projectId}`);
    return response.data;
  },

  // Get top rated projects
  getTopRated: async (limit = 10, minRatings = 3) => {
    const response = await api.get(`/ratings/top?limit=${limit}&min_ratings=${minRatings}`);
    return response.data;
  },
};

// Search API
export const searchApi = {
  // Advanced search
  searchProjects: async (params: {
    keyword?: string;
    category?: string;
    difficulty?: string;
    tech_stack?: string;
    min_score?: number;
    max_score?: number;
    ai_generated?: boolean;
    sort_by?: string;
    sort_order?: string;
    limit?: number;
    offset?: number;
  }) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    });
    const response = await api.get(`/projects/search?${queryParams.toString()}`);
    return response.data;
  },

  // Get trending projects
  getTrending: async (days = 7, limit = 10) => {
    const response = await api.get(`/projects/trending?days=${days}&limit=${limit}`);
    return response.data;
  },

  // Get top rated by portfolio score
  getTopRated: async (limit = 10) => {
    const response = await api.get(`/projects/top-rated?limit=${limit}`);
    return response.data;
  },
};

// Stats API
export const statsApi = {
  // Get global stats
  getGlobalStats: async () => {
    const response = await api.get('/stats/global');
    return response.data;
  },

  // Get user personal stats
  getUserStats: async () => {
    const response = await api.get('/stats/me');
    return response.data;
  },

  // Get user activity
  getUserActivity: async (limit = 20) => {
    const response = await api.get(`/stats/activity?limit=${limit}`);
    return response.data;
  },

  // Get leaderboard
  getLeaderboard: async (metric: 'votes_received' | 'projects_created' | 'votes_given' = 'votes_received', limit = 10) => {
    const response = await api.get(`/stats/leaderboard?metric=${metric}&limit=${limit}`);
    return response.data;
  },
};

// AI Generation API
export const aiApi = {
  // Generate idea
  generateIdea: async (params: {
    skill_level: string;
    tech_stack: string;
    time_available: string;
    category: string;
    interests: string;
  }) => {
    const response = await api.post('/ai/generate', params);
    return response.data;
  },

  // Generate and save idea
  generateAndSave: async (params: {
    skill_level: string;
    tech_stack: string;
    time_available: string;
    category: string;
    interests: string;
  }) => {
    const response = await api.post('/ai/generate-and-save', params);
    return response.data;
  },
};

export default api;
