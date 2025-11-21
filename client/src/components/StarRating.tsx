import { Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { ratingsApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface StarRatingProps {
  projectId: number;
  averageRating?: number;
  ratingsCount?: number;
  showCount?: boolean;
  interactive?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onRatingChange?: (rating: number, avgRating: number) => void;
}

export default function StarRating({
  projectId,
  averageRating = 0,
  ratingsCount = 0,
  showCount = true,
  interactive = true,
  size = 'md',
  onRatingChange
}: StarRatingProps) {
  const { user } = useAuth();
  const [userRating, setUserRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [avgRating, setAvgRating] = useState(averageRating);
  const [count, setCount] = useState(ratingsCount);

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const starSize = sizeClasses[size];

  // Load user's rating on mount
  useEffect(() => {
    if (user && interactive) {
      loadUserRating();
    }
  }, [user, projectId]);

  const loadUserRating = async () => {
    try {
      const data = await ratingsApi.getProjectRatings(projectId);
      if (data.user_rating) {
        setUserRating(data.user_rating);
      }
      setAvgRating(data.average_rating);
      setCount(data.ratings_count);
    } catch (error) {
      console.error('Failed to load rating:', error);
    }
  };

  const handleRate = async (rating: number) => {
    if (!user) {
      alert('Please login to rate');
      return;
    }

    if (!interactive || isLoading) return;

    setIsLoading(true);
    const previousRating = userRating;

    try {
      // Optimistic update
      setUserRating(rating);

      // Make API call
      await ratingsApi.rateProject(projectId, rating);

      // Reload to get updated average
      const data = await ratingsApi.getProjectRatings(projectId);
      setAvgRating(data.average_rating);
      setCount(data.ratings_count);

      onRatingChange?.(rating, data.average_rating);
    } catch (error) {
      // Revert on error
      setUserRating(previousRating);
      console.error('Failed to rate:', error);
      alert('Failed to submit rating. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const displayRating = hoverRating || userRating || avgRating;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        {/* Stars */}
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <motion.button
              key={star}
              whileHover={interactive && user ? { scale: 1.2 } : {}}
              whileTap={interactive && user ? { scale: 0.9 } : {}}
              onClick={() => handleRate(star)}
              onMouseEnter={() => interactive && setHoverRating(star)}
              onMouseLeave={() => interactive && setHoverRating(0)}
              disabled={!interactive || !user || isLoading}
              className={`
                transition-all duration-200
                ${interactive && user ? 'cursor-pointer' : 'cursor-default'}
                ${isLoading ? 'opacity-50' : ''}
              `}
              title={
                !user ? 'Login to rate' :
                interactive ? `Rate ${star} star${star > 1 ? 's' : ''}` :
                `${avgRating.toFixed(1)} stars`
              }
            >
              <Star
                className={`
                  ${starSize}
                  transition-all duration-200
                  ${star <= Math.floor(displayRating)
                    ? 'fill-accent text-accent'
                    : star === Math.ceil(displayRating) && displayRating % 1 !== 0
                    ? 'fill-accent/50 text-accent'
                    : 'fill-none text-muted-foreground/30'
                  }
                  ${hoverRating >= star ? 'fill-accent/70 text-accent' : ''}
                `}
              />
            </motion.button>
          ))}
        </div>

        {/* Rating Count */}
        {showCount && (
          <span className="text-sm text-muted-foreground">
            {avgRating > 0 ? (
              <>
                <span className="font-semibold">{avgRating.toFixed(1)}</span>
                {count > 0 && <span className="text-muted-foreground/70"> ({count})</span>}
              </>
            ) : (
              <span className="text-muted-foreground/70">No ratings yet</span>
            )}
          </span>
        )}
      </div>

      {/* User's Rating Indicator */}
      {interactive && userRating > 0 && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-accent font-medium"
        >
          You rated: {userRating} star{userRating > 1 ? 's' : ''}
        </motion.p>
      )}
    </div>
  );
}
