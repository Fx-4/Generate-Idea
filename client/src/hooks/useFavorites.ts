import { useState, useEffect } from 'react';
import type { Project } from '../types/index';

export function useFavorites() {
  const [favorites, setFavorites] = useState<number[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('favorites');
    if (stored) {
      setFavorites(JSON.parse(stored));
    }
  }, []);

  const toggleFavorite = (projectId: number) => {
    setFavorites((prev) => {
      const newFavorites = prev.includes(projectId)
        ? prev.filter((id) => id !== projectId)
        : [...prev, projectId];
      localStorage.setItem('favorites', JSON.stringify(newFavorites));
      return newFavorites;
    });
  };

  const isFavorite = (projectId: number) => favorites.includes(projectId);

  return { favorites, toggleFavorite, isFavorite };
}

export function useVotes() {
  const [votes, setVotes] = useState<Record<number, 'up' | 'down'>>({});

  useEffect(() => {
    const stored = localStorage.getItem('votes');
    if (stored) {
      setVotes(JSON.parse(stored));
    }
  }, []);

  const vote = (projectId: number, type: 'up' | 'down') => {
    setVotes((prev) => {
      const newVotes = { ...prev };
      if (newVotes[projectId] === type) {
        delete newVotes[projectId]; // Remove vote if clicking same
      } else {
        newVotes[projectId] = type;
      }
      localStorage.setItem('votes', JSON.stringify(newVotes));
      return newVotes;
    });
  };

  const getVote = (projectId: number) => votes[projectId];

  return { votes, vote, getVote };
}
