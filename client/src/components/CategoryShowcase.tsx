import { motion } from 'framer-motion';
import {
  Code2,
  Smartphone,
  Database,
  Terminal,
  Gamepad2,
  Chrome,
  Brain,
  Lightbulb,
  Coins,
  type LucideProps
} from 'lucide-react';
import type { FC } from 'react';

interface CategoryCardProps {
  icon: FC<LucideProps>;
  title: string;
  description: string;
  color: string;
  count: number;
  onClick: () => void;
}

const CategoryCard = ({ icon: Icon, title, description, color, count, onClick }: CategoryCardProps) => (
  <motion.div
    whileHover={{ y: -8, scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`relative overflow-hidden rounded-2xl p-6 cursor-pointer group bg-gradient-to-br ${color} shadow-lg hover:shadow-2xl transition-all duration-300`}
  >
    {/* Background Pattern */}
    <div className="absolute inset-0 opacity-10">
      <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white" />
      <div className="absolute -left-4 -bottom-4 w-32 h-32 rounded-full bg-white" />
    </div>

    {/* Content */}
    <div className="relative z-10">
      <div className="flex items-start justify-between mb-4">
        <motion.div
          whileHover={{ rotate: 360, scale: 1.2 }}
          transition={{ duration: 0.6 }}
          className="p-3 bg-foreground/20 backdrop-blur-sm rounded-xl"
        >
          <Icon className="w-8 h-8 text-background" />
        </motion.div>
        <span className="px-3 py-1 bg-foreground/20 backdrop-blur-sm rounded-full text-background text-sm font-semibold">
          {count} ideas
        </span>
      </div>

      <h3 className="text-xl font-bold text-background mb-2 group-hover:scale-105 transition-transform">
        {title}
      </h3>
      <p className="text-background/90 text-sm leading-relaxed">
        {description}
      </p>

      {/* Hover Arrow */}
      <motion.div
        initial={{ x: -10, opacity: 0 }}
        whileHover={{ x: 0, opacity: 1 }}
        className="absolute bottom-6 right-6 text-background"
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </motion.div>
    </div>
  </motion.div>
);

interface CategoryShowcaseProps {
  onCategorySelect: (category: string) => void;
}

export default function CategoryShowcase({ onCategorySelect }: CategoryShowcaseProps) {
  const categories = [
    {
      icon: Code2,
      title: 'Web Development',
      description: 'Full-stack applications, SPAs, and progressive web apps',
      color: 'from-blue-500 to-cyan-500',
      count: 15,
      value: 'Web Development',
    },
    {
      icon: Smartphone,
      title: 'Mobile Development',
      description: 'iOS, Android, and cross-platform mobile applications',
      color: 'from-purple-500 to-pink-500',
      count: 8,
      value: 'Mobile Development',
    },
    {
      icon: Database,
      title: 'API Development',
      description: 'RESTful APIs, GraphQL, and microservices',
      color: 'from-green-500 to-emerald-500',
      count: 6,
      value: 'API Development',
    },
    {
      icon: Terminal,
      title: 'CLI Tools',
      description: 'Command-line utilities and automation tools',
      color: 'from-gray-600 to-gray-800',
      count: 5,
      value: 'CLI Tool',
    },
    {
      icon: Gamepad2,
      title: 'Game Development',
      description: '2D/3D games and interactive experiences',
      color: 'from-red-500 to-orange-500',
      count: 5,
      value: 'Game Development',
    },
    {
      icon: Chrome,
      title: 'Browser Extensions',
      description: 'Chrome, Firefox, and Edge extensions',
      color: 'from-yellow-500 to-amber-500',
      count: 5,
      value: 'Browser Extension',
    },
    {
      icon: Brain,
      title: 'Data Science',
      description: 'ML, AI, data analysis, and visualization',
      color: 'from-indigo-500 to-purple-600',
      count: 5,
      value: 'Data Science',
    },
    {
      icon: Lightbulb,
      title: 'Productivity',
      description: 'Tools to boost productivity and workflow',
      color: 'from-teal-500 to-cyan-600',
      count: 5,
      value: 'Productivity',
    },
    {
      icon: Coins,
      title: 'Blockchain',
      description: 'Web3, DeFi, NFTs, and smart contracts',
      color: 'from-orange-500 to-red-600',
      count: 6,
      value: 'Blockchain',
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h2 className="text-3xl font-bold text-foreground mb-2">
          Explore by Category
        </h2>
        <p className="text-muted-foreground">
          Choose a category to discover amazing project ideas
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category, index) => (
          <motion.div
            key={category.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <CategoryCard
              {...category}
              onClick={() => onCategorySelect(category.value)}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
