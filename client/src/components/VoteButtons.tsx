import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { votesApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface VoteButtonsProps {
  projectId: number;
  initialVotes?: number;
  onVoteChange?: (newVotes: number) => void;
}

export default function VoteButtons({ projectId, initialVotes = 0, onVoteChange }: VoteButtonsProps) {
  const { user } = useAuth();
  const [userVote, setUserVote] = useState<'up' | 'down' | null>(null);
  const [votes, setVotes] = useState(initialVotes);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch user's vote on mount
  useEffect(() => {
    if (user) {
      loadUserVote();
    }
  }, [user, projectId]);

  const loadUserVote = async () => {
    try {
      const userVotes = await votesApi.getUserVotes();
      const vote = userVotes[projectId];
      if (vote) {
        setUserVote(vote as 'up' | 'down');
      }
    } catch (error) {
      console.error('Failed to load user vote:', error);
    }
  };

  const handleVote = async (voteType: 'up' | 'down') => {
    if (!user) {
      alert('Please login to vote');
      return;
    }

    if (isLoading) return;

    setIsLoading(true);
    const previousVote = userVote;
    const previousVotes = votes;

    try {
      // Optimistic update
      let voteChange = 0;

      if (userVote === voteType) {
        // Remove vote (toggle off)
        setUserVote(null);
        voteChange = voteType === 'up' ? -1 : 1;
      } else if (userVote) {
        // Change vote
        setUserVote(voteType);
        voteChange = voteType === 'up' ? 2 : -2;
      } else {
        // New vote
        setUserVote(voteType);
        voteChange = voteType === 'up' ? 1 : -1;
      }

      const newVotes = votes + voteChange;
      setVotes(newVotes);
      onVoteChange?.(newVotes);

      // Make API call
      await votesApi.vote(projectId, voteType);
    } catch (error) {
      // Revert on error
      setUserVote(previousVote);
      setVotes(previousVotes);
      onVoteChange?.(previousVotes);
      console.error('Failed to vote:', error);
      alert('Failed to vote. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Upvote Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => handleVote('up')}
        disabled={isLoading || !user}
        className={`
          flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium text-sm
          transition-all duration-200 border-2
          ${userVote === 'up'
            ? 'bg-accent text-accent-foreground border-accent shadow-md'
            : 'bg-card text-muted-foreground border-border hover:border-accent hover:text-accent'
          }
          ${!user ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${isLoading ? 'opacity-50 cursor-wait' : ''}
        `}
        title={!user ? 'Login to vote' : 'Upvote'}
      >
        <ThumbsUp className={`w-4 h-4 ${userVote === 'up' ? 'fill-current' : ''}`} />
        <span>{userVote === 'up' ? 'Upvoted' : 'Upvote'}</span>
      </motion.button>

      {/* Vote Count */}
      <motion.div
        key={votes}
        initial={{ scale: 1.2 }}
        animate={{ scale: 1 }}
        className="flex items-center justify-center min-w-[3rem] px-2 py-1 rounded-lg bg-muted font-bold text-foreground"
      >
        {votes}
      </motion.div>

      {/* Downvote Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => handleVote('down')}
        disabled={isLoading || !user}
        className={`
          flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium text-sm
          transition-all duration-200 border-2
          ${userVote === 'down'
            ? 'bg-destructive text-destructive-foreground border-destructive shadow-md'
            : 'bg-card text-muted-foreground border-border hover:border-destructive hover:text-destructive'
          }
          ${!user ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${isLoading ? 'opacity-50 cursor-wait' : ''}
        `}
        title={!user ? 'Login to vote' : 'Downvote'}
      >
        <ThumbsDown className={`w-4 h-4 ${userVote === 'down' ? 'fill-current' : ''}`} />
        <span>{userVote === 'down' ? 'Downvoted' : 'Downvote'}</span>
      </motion.button>
    </div>
  );
}
