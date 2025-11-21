import { Search, Filter, X, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

interface SearchBarProps {
  onSearch: (params: SearchParams) => void;
  categories?: string[];
}

export interface SearchParams {
  keyword?: string;
  category?: string;
  difficulty?: string;
  tech_stack?: string;
  min_score?: number;
  max_score?: number;
  sort_by?: string;
  sort_order?: string;
}

export default function SearchBar({ onSearch, categories = [] }: SearchBarProps) {
  const [keyword, setKeyword] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchParams>({
    category: '',
    difficulty: '',
    tech_stack: '',
    min_score: undefined,
    max_score: undefined,
    sort_by: 'votes',
    sort_order: 'desc'
  });

  const handleSearch = () => {
    onSearch({
      keyword: keyword || undefined,
      ...filters
    });
  };

  const handleClearFilters = () => {
    setKeyword('');
    setFilters({
      category: '',
      difficulty: '',
      tech_stack: '',
      min_score: undefined,
      max_score: undefined,
      sort_by: 'votes',
      sort_order: 'desc'
    });
    onSearch({});
  };

  const activeFiltersCount = Object.entries(filters).filter(
    ([key, value]) => value && value !== '' && key !== 'sort_by' && key !== 'sort_order'
  ).length;

  return (
    <div className="w-full space-y-4">
      {/* Main Search Bar */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Cari projek yang mulia... (contoh: chat, dashboard, e-commerce)"
            className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-input focus:border-ring focus:ring-2 focus:ring-ring/20 transition-all outline-none text-foreground placeholder-muted-foreground bg-background"
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSearch}
          className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors shadow-md flex items-center gap-2"
        >
          <Search className="w-5 h-5" />
          <span>Cari</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowFilters(!showFilters)}
          className={`px-6 py-3 font-semibold rounded-xl transition-all shadow-md flex items-center gap-2 border-2 ${
            showFilters
              ? 'bg-secondary text-secondary-foreground border-secondary'
              : 'bg-card text-foreground border-border hover:border-secondary'
          }`}
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span>Filter</span>
          {activeFiltersCount > 0 && (
            <span className="px-2 py-0.5 bg-primary text-primary-foreground rounded-full text-xs font-bold">
              {activeFiltersCount}
            </span>
          )}
        </motion.button>
      </div>

      {/* Advanced Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-card rounded-xl shadow-lg border-2 border-border p-6 space-y-4 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filter Pencarian yang Terhormat
              </h3>
              <button
                onClick={handleClearFilters}
                className="text-sm text-destructive hover:text-destructive/90 font-medium flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                Bersihkan Semua
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Category Filter */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Kategori
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border-2 border-input focus:border-ring focus:ring-2 focus:ring-ring/20 transition-all outline-none bg-background text-foreground"
                >
                  <option value="">Semua Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Difficulty Filter */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Tingkat Kesulitan
                </label>
                <select
                  value={filters.difficulty}
                  onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border-2 border-input focus:border-ring focus:ring-2 focus:ring-ring/20 transition-all outline-none bg-background text-foreground"
                >
                  <option value="">Semua Tingkat</option>
                  <option value="beginner">Pemula</option>
                  <option value="intermediate">Menengah</option>
                  <option value="advanced">Mahir</option>
                </select>
              </div>

              {/* Tech Stack Filter */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Teknologi
                </label>
                <input
                  type="text"
                  value={filters.tech_stack}
                  onChange={(e) => setFilters({ ...filters, tech_stack: e.target.value })}
                  placeholder="contoh: React, Node.js"
                  className="w-full px-4 py-2 rounded-lg border-2 border-input focus:border-ring focus:ring-2 focus:ring-ring/20 transition-all outline-none bg-background text-foreground"
                />
              </div>

              {/* Min Portfolio Score */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Skor Portfolio Minimum
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={filters.min_score || ''}
                  onChange={(e) => setFilters({ ...filters, min_score: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="1-10"
                  className="w-full px-4 py-2 rounded-lg border-2 border-input focus:border-ring focus:ring-2 focus:ring-ring/20 transition-all outline-none bg-background text-foreground"
                />
              </div>

              {/* Max Portfolio Score */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Skor Portfolio Maksimum
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={filters.max_score || ''}
                  onChange={(e) => setFilters({ ...filters, max_score: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="1-10"
                  className="w-full px-4 py-2 rounded-lg border-2 border-input focus:border-ring focus:ring-2 focus:ring-ring/20 transition-all outline-none bg-background text-foreground"
                />
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Urutkan Berdasarkan
                </label>
                <select
                  value={filters.sort_by}
                  onChange={(e) => setFilters({ ...filters, sort_by: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border-2 border-input focus:border-ring focus:ring-2 focus:ring-ring/20 transition-all outline-none bg-background text-foreground"
                >
                  <option value="votes">Suara Terbanyak</option>
                  <option value="created_at">Terbaru</option>
                  <option value="portfolio_score">Skor Portfolio</option>
                  <option value="title">Judul (A-Z)</option>
                </select>
              </div>
            </div>

            {/* Sort Order Toggle */}
            <div className="flex items-center gap-4 pt-2">
              <label className="text-sm font-semibold text-foreground">
                Urutan:
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setFilters({ ...filters, sort_order: 'desc' })}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    filters.sort_order === 'desc'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  Menurun
                </button>
                <button
                  onClick={() => setFilters({ ...filters, sort_order: 'asc' })}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    filters.sort_order === 'asc'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  Menaik
                </button>
              </div>
            </div>

            {/* Apply Filters Button */}
            <div className="pt-4 border-t border-border">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSearch}
                className="w-full px-6 py-3 bg-gradient-to-r from-primary to-secondary text-primary-foreground font-bold rounded-lg hover:from-primary/90 hover:to-secondary/90 transition-all shadow-lg"
              >
                Terapkan Filter
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
