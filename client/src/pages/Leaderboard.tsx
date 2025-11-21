import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Crown, TrendingUp, FolderPlus, ThumbsUp } from 'lucide-react';
import { statsApi } from '../services/api';
import NavigationHeader from '../components/NavigationHeader';

interface LeaderboardEntry {
  user_id: number;
  username: string;
  email: string;
  score: number;
  rank: number;
}

export default function Leaderboard() {
  const [metric, setMetric] = useState<'votes_received' | 'projects_created' | 'votes_given'>('votes_received');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, [metric]);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const data = await statsApi.getLeaderboard(metric, 10);
      setLeaderboard(data.leaderboard);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-8 h-8 text-yellow-500 fill-yellow-400" />;
      case 2:
        return <Medal className="w-7 h-7 text-muted-foreground fill-muted" />;
      case 3:
        return <Medal className="w-6 h-6 text-orange-600 fill-orange-500" />;
      default:
        return <div className="w-8 h-8 flex items-center justify-center font-bold text-muted-foreground">#{rank}</div>;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'from-yellow-400 via-yellow-500 to-orange-500';
      case 2:
        return 'from-muted via-muted-foreground to-muted-foreground';
      case 3:
        return 'from-orange-400 via-orange-500 to-red-500';
      default:
        return 'from-primary to-secondary';
    }
  };

  const metrics = [
    {
      key: 'votes_received' as const,
      label: 'Most Votes',
      icon: <TrendingUp className="w-5 h-5" />,
      description: 'Projects with highest popularity'
    },
    {
      key: 'projects_created' as const,
      label: 'Most Projects',
      icon: <FolderPlus className="w-5 h-5" />,
      description: 'Most prolific creators'
    },
    {
      key: 'votes_given' as const,
      label: 'Most Active',
      icon: <ThumbsUp className="w-5 h-5" />,
      description: 'Most engaged community members'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader
        title="Leaderboard"
        subtitle="Top contributors in the community"
      />

      <div className="max-w-6xl mx-auto px-4 py-12 space-y-8">
        {/* Trophy Icon */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="flex justify-center">
            <motion.div
              animate={{ rotate: [0, 10, -10, 10, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <Trophy className="w-20 h-20 text-yellow-500 fill-yellow-400" />
            </motion.div>
          </div>
        </motion.div>

        {/* Metric Tabs */}
        <div className="flex flex-wrap justify-center gap-4">
          {metrics.map((m) => (
            <motion.button
              key={m.key}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setMetric(m.key)}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-semibold transition-all shadow-lg ${
                metric === m.key
                  ? 'bg-gradient-to-r from-secondary to-primary text-white scale-105'
                  : 'bg-card text-foreground hover:shadow-xl'
              }`}
            >
              {m.icon}
              <div className="text-left">
                <p className="text-sm">{m.label}</p>
                {metric === m.key && (
                  <p className="text-xs opacity-90">{m.description}</p>
                )}
              </div>
            </motion.button>
          ))}
        </div>

        {/* Leaderboard */}
        <div className="bg-card rounded-3xl shadow-2xl overflow-hidden">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"
              />
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Trophy className="w-16 h-16 mx-auto mb-4 text-muted" />
              <p className="text-lg">No data available for this category yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {leaderboard.map((entry, idx) => (
                <motion.div
                  key={entry.user_id}
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`flex items-center gap-6 p-6 hover:bg-muted/50 transition-colors ${
                    entry.rank <= 3 ? 'bg-gradient-to-r ' + getRankColor(entry.rank) + ' bg-opacity-5' : ''
                  }`}
                >
                  {/* Rank Icon */}
                  <div className="flex-shrink-0">
                    {getRankIcon(entry.rank)}
                  </div>

                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold text-foreground truncate">
                      {entry.username}
                    </h3>
                    <p className="text-sm text-muted-foreground truncate">{entry.email}</p>
                  </div>

                  {/* Score Badge */}
                  <div
                    className={`flex-shrink-0 px-6 py-3 rounded-2xl font-bold text-white bg-gradient-to-r ${getRankColor(entry.rank)} shadow-lg`}
                  >
                    <div className="text-center">
                      <p className="text-3xl">{entry.score}</p>
                      <p className="text-xs opacity-90">
                        {metric === 'votes_received' && 'votes'}
                        {metric === 'projects_created' && 'projects'}
                        {metric === 'votes_given' && 'engaged'}
                      </p>
                    </div>
                  </div>

                  {/* Crown for #1 */}
                  {entry.rank === 1 && (
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute top-0 right-0 transform translate-x-1/4 -translate-y-1/4"
                    >
                      <Crown className="w-12 h-12 text-yellow-400 fill-yellow-300" />
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Message */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <p className="text-muted-foreground italic">
            "True honor comes not from rankings, but from the contributions you make to the community."
          </p>
        </motion.div>
      </div>
    </div>
  );
}
