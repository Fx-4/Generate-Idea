import axios from 'axios';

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

export type Comment = {
  id: number;
  project_id: number;
  user_id: number;
  username: string;
  content: string;
  parent_id?: number | null;
  likes: number;
  created_at: string;
  updated_at: string;
};

export type CreateCommentRequest = {
  project_id: number;
  content: string;
  parent_id?: number | null;
};

export const commentsApi = {
  // Get comments for a project
  getProjectComments: async (projectId: number, sortBy: 'newest' | 'oldest' | 'likes' = 'newest') => {
    const response = await api.get<{ comments: Comment[]; total: number }>(`/comments/projects/${projectId}?sort_by=${sortBy}`);
    return response.data;
  },

  // Create a new comment
  createComment: async (data: CreateCommentRequest) => {
    const response = await api.post<Comment>('/comments', data);
    return response.data;
  },

  // Update a comment
  updateComment: async (commentId: number, content: string) => {
    const response = await api.put<Comment>(`/comments/${commentId}`, { content });
    return response.data;
  },

  // Delete a comment
  deleteComment: async (commentId: number) => {
    const response = await api.delete(`/comments/${commentId}`);
    return response.data;
  },

  // Like/unlike a comment
  likeComment: async (commentId: number) => {
    const response = await api.post<{ liked: boolean; message: string }>(`/comments/${commentId}/like`);
    return response.data;
  },

  // Get user liked comments
  getUserLikedComments: async (projectId: number) => {
    const response = await api.get<{ liked_comments: Record<number, boolean> }>(`/comments/projects/${projectId}/liked`);
    return response.data.liked_comments;
  },
};
