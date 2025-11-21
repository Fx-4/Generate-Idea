import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Heart,
  ThumbsUp,
  ThumbsDown,
  FolderOpen,
  TrendingUp,
  Star,
  Activity,
  Award,
  Clock
} from 'lucide-react';
import { statsApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import NavigationHeader from '../components/NavigationHeader';

interface UserStats {
  user_id: number;
  stats: {
    favorites_count: number;
    votes_given_count: number;
    upvotes_count: number;
    downvotes_count: number;
    projects_created: number;
    votes_received_total: number;
  };
  top_favorite_project?: {
    id: number;
    title: string;
    category: string;
    portfolio_score: number;
    votes: number;
  };
  top_created_project?: {
    id: number;
    title: string;
    category: string;
    portfolio_score: number;
    votes: number;
  };
}

interface Activity {
  type: string;
  timestamp: string;
  project_id: number;
  title: string;
  vote_type?: string;
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadDashboardData();
  }, [user, navigate]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, activityData] = await Promise.all([
        statsApi.getUserStats(),
        statsApi.getUserActivity(10)
      ]);
      setStats(statsData);
      setActivities(activityData.activities);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'favorite':
        return <Heart className="w-4 h-4 text-destructive fill-destructive" />;
      case 'vote':
        return <ThumbsUp className="w-4 h-4 text-accent" />;
      case 'project_created':
        return <FolderOpen className="w-4 h-4 text-primary" />;
      default:
        return <Activity className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getActivityText = (activity: Activity) => {
    switch (activity.type) {
      case 'favorite':
        return `Saved project "${activity.title}"`;
      case 'vote':
        return `${activity.vote_type === 'up' ? 'Upvoted' : 'Downvoted'} "${activity.title}"`;
      case 'project_created':
        return `Created project "${activity.title}"`;
      default:
        return activity.title;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Failed to load data. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader
        title="Your Dashboard"
        subtitle={`Welcome back, ${user?.username}`}
      />

      <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={<Heart className="w-8 h-8" />}
            title="Saved Favorites"
            value={stats.stats.favorites_count}
            color="from-red-500 to-pink-500"
          />
          <StatCard
            icon={<ThumbsUp className="w-8 h-8" />}
            title="Votes Cast"
            value={stats.stats.votes_given_count}
            subtitle={`${stats.stats.upvotes_count} up, ${stats.stats.downvotes_count} down`}
            color="from-green-500 to-emerald-500"
          />
          <StatCard
            icon={<FolderOpen className="w-8 h-8" />}
            title="Projects Created"
            value={stats.stats.projects_created}
            color="from-blue-500 to-cyan-500"
          />
          <StatCard
            icon={<TrendingUp className="w-8 h-8" />}
            title="Votes Received"
            value={stats.stats.votes_received_total}
            color="from-purple-500 to-indigo-500"
          />
        </div>

        {/* Top Projects */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Favorite */}
          {stats.top_favorite_project && (
            <TopProjectCard
              icon={<Star className="w-6 h-6" />}
              title="Top Favorite"
              project={stats.top_favorite_project}
              color="from-yellow-500 to-orange-500"
            />
          )}

          {/* Top Created */}
          {stats.top_created_project && (
            <TopProjectCard
              icon={<Award className="w-6 h-6" />}
              title="Best Creation"
              project={stats.top_created_project}
              color="from-purple-500 to-pink-500"
            />
          )}
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl shadow-xl p-6"
        >
          <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Clock className="w-6 h-6 text-primary" />
            Recent Activity
          </h2>

          {activities.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No activity recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {activities.map((activity, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex items-start gap-3 p-4 rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="mt-1">{getActivityIcon(activity.type)}</div>
                  <div className="flex-1">
                    <p className="text-foreground">{getActivityText(activity)}</p>
                    <p className="text-sm text-muted-foreground">{formatTimestamp(activity.timestamp)}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({
  icon,
  title,
  value,
  subtitle,
  color
}: {
  icon: React.ReactNode;
  title: string;
  value: number;
  subtitle?: string;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05, y: -5 }}
      className="bg-card rounded-2xl shadow-lg p-6 space-y-3"
    >
      <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${color} text-white`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-muted-foreground font-medium">{title}</p>
        <p className="text-4xl font-bold text-foreground">{value}</p>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </div>
    </motion.div>
  );
}

// Top Project Card
function TopProjectCard({
  icon,
  title,
  project,
  color
}: {
  icon: React.ReactNode;
  title: string;
  project: {
    title: string;
    category: string;
    portfolio_score: number;
    votes: number;
  };
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="bg-card rounded-2xl shadow-lg p-6 space-y-4"
    >
      <div className="flex items-center gap-3">
        <div className={`p-3 rounded-xl bg-gradient-to-br ${color} text-white`}>
          {icon}
        </div>
        <h3 className="text-lg font-bold text-foreground">{title}</h3>
      </div>

      <div className="space-y-2">
        <h4 className="text-xl font-bold text-foreground">{project.title}</h4>
        <div className="flex items-center gap-4 text-sm">
          <span className="px-3 py-1 bg-primary/10 text-primary rounded-full font-medium">
            {project.category}
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            Score: {project.portfolio_score}
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <ThumbsUp className="w-4 h-4" />
            {project.votes} votes
          </span>
        </div>
      </div>
    </motion.div>
  );
}
