// Fallback Gemini Service (no external dependencies)
// Use this if @google/generative-ai is not installed

export const geminiService = {
  generateCustomIdea: async (preferences: {
    category?: string;
    difficulty?: string;
    techStack?: string;
    interests?: string;
  }) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
      title: `${preferences.interests || 'Custom'} Project`,
      description: `A ${preferences.difficulty || 'beginner'} level project using ${preferences.techStack || 'modern technologies'}. This is a demo response - install @google/generative-ai package for real AI generation.`,
      techStack: {
        frontend: 'React',
        backend: 'Node.js',
        database: 'PostgreSQL',
      },
      features: [
        'User authentication',
        'CRUD operations',
        'Responsive design',
        'API integration',
      ],
      timeEstimate: '1-2 weeks',
      portfolioScore: 8,
      monetizationTip: 'Add premium features or sell as template',
    };
  },

  enhanceProjectIdea: async (projectTitle: string, projectDescription: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return `Demo response for ${projectTitle}. Install @google/generative-ai for real AI suggestions.`;
  },

  getLearningPath: async (projectTitle: string, techStack: string, currentSkillLevel: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return `Demo learning path for ${projectTitle}. Install @google/generative-ai for personalized recommendations.`;
  },

  generateCodeSnippet: async (feature: string, techStack: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return `// Demo code snippet for ${feature}\n// Install @google/generative-ai for real code generation`;
  },

  chat: async (message: string, context?: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return `Demo response to: ${message}. Install @google/generative-ai package for real AI chat.`;
  },
};
