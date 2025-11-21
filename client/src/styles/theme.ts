// IdeasSpark Color Theme - Consistent & Attractive
export const theme = {
  // Primary Brand Colors
  primary: {
    light: 'from-blue-400 to-indigo-500',
    main: 'from-blue-500 to-indigo-600',
    dark: 'from-blue-600 to-indigo-700',
    gradient: 'bg-gradient-to-r from-blue-500 to-indigo-600',
  },

  // Secondary/Accent Colors
  accent: {
    purple: 'from-purple-500 to-pink-500',
    pink: 'from-pink-500 to-rose-500',
    teal: 'from-teal-500 to-cyan-500',
    orange: 'from-orange-500 to-amber-500',
  },

  // Interactive Elements
  interactive: {
    save: 'bg-red-100 text-red-600 border-red-300 hover:bg-red-200',
    vote: {
      up: 'bg-green-100 text-green-600 hover:bg-green-200',
      down: 'bg-red-100 text-red-600 hover:bg-red-200',
    },
    share: 'bg-blue-100 text-blue-600 hover:bg-blue-200',
    aiPrompts: 'from-indigo-500 to-purple-600',
    aiGenerator: 'from-pink-500 to-purple-600',
    aiAssistant: 'from-purple-500 to-pink-500',
  },

  // Category Colors
  categories: {
    web: 'from-blue-500 to-cyan-500',
    mobile: 'from-purple-500 to-pink-500',
    api: 'from-green-500 to-emerald-500',
    cli: 'from-gray-600 to-gray-800',
    game: 'from-red-500 to-orange-500',
    extension: 'from-yellow-500 to-amber-500',
    dataScience: 'from-indigo-500 to-purple-600',
    productivity: 'from-teal-500 to-cyan-600',
    blockchain: 'from-orange-500 to-red-600',
  },

  // Status Colors
  status: {
    success: 'from-green-500 to-emerald-600',
    warning: 'from-yellow-500 to-orange-500',
    error: 'from-red-500 to-rose-600',
    info: 'from-blue-500 to-indigo-500',
  },

  // Difficulty Colors
  difficulty: {
    beginner: 'bg-green-100 text-green-800 border-green-200',
    intermediate: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    advanced: 'bg-red-100 text-red-800 border-red-200',
  },

  // Background Gradients
  backgrounds: {
    main: 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50',
    card: 'bg-white',
    cardHover: 'hover:shadow-2xl',
  },
};

// Button Classes
export const buttonStyles = {
  primary: 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-shadow',
  secondary: 'bg-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-300 transition-colors',
  accent: 'bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-shadow',
  ghost: 'bg-transparent border border-gray-300 hover:bg-gray-50 transition-colors rounded-lg',
};
