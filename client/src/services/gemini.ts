import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

console.log('🔑 Gemini API Key status:', API_KEY ? '✅ Found' : '❌ Not found');
console.log('🔑 API Key (first 10 chars):', API_KEY?.substring(0, 10));

if (!API_KEY) {
  console.error('❌ Gemini API key not found in environment variables!');
  console.log('💡 Make sure VITE_GEMINI_API_KEY is set in .env file');
}

let genAI: GoogleGenerativeAI | null = null;

try {
  if (API_KEY) {
    genAI = new GoogleGenerativeAI(API_KEY);
    console.log('✅ Gemini AI initialized successfully');
  }
} catch (error) {
  console.error('❌ Error initializing Gemini AI:', error);
}

export const geminiService = {
  /**
   * Generate a custom project idea based on user preferences
   */
  generateCustomIdea: async (preferences: {
    category?: string;
    difficulty?: string;
    techStack?: string;
    interests?: string;
  }) => {
    console.log('🚀 Generating custom idea with preferences:', preferences);

    if (!genAI) {
      console.error('❌ Gemini API not initialized!');
      throw new Error('Gemini API not initialized. Please check your API key.');
    }

    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      console.log('✅ Model obtained: gemini-2.5-flash');

    const prompt = `Generate a unique coding project idea with the following details:

Category: ${preferences.category || 'Any'}
Difficulty: ${preferences.difficulty || 'Any'}
Tech Stack: ${preferences.techStack || 'Modern web technologies'}
Interests: ${preferences.interests || 'General software development'}

Please provide:
1. Project Title
2. Brief Description (2-3 sentences)
3. Recommended Tech Stack (Frontend, Backend, Database)
4. 3-5 Key Features
5. Estimated Time to Complete
6. Portfolio Impact Score (1-10)
7. Monetization Potential (brief tip)

Format the response as JSON with these fields: title, description, techStack (object with frontend, backend, database), features (array), timeEstimate, portfolioScore, monetizationTip`;

      console.log('📝 Sending prompt to Gemini...');
      const result = await model.generateContent(prompt);
      console.log('✅ Got response from Gemini');

      const response = await result.response;
      const text = response.text();
      console.log('📄 Response text:', text.substring(0, 200));

      try {
        // Try to parse JSON from the response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          console.log('✅ Successfully parsed JSON response');
          return parsed;
        }
        console.log('⚠️ No JSON found, returning raw text');
        return { rawText: text };
      } catch (error) {
        console.error('❌ Error parsing JSON:', error);
        return { rawText: text };
      }
    } catch (error) {
      console.error('❌ Error generating idea:', error);
      throw error;
    }
  },

  /**
   * Get AI-powered suggestions to enhance an existing project
   */
  enhanceProjectIdea: async (projectTitle: string, projectDescription: string) => {
    if (!genAI) {
      throw new Error('Gemini API not initialized');
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `Given this project idea:
Title: ${projectTitle}
Description: ${projectDescription}

Provide 3-5 creative enhancement suggestions or unique features that could make this project stand out. Be specific and actionable.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  },

  /**
   * Get personalized learning path recommendations
   */
  getLearningPath: async (projectTitle: string, techStack: string, currentSkillLevel: string) => {
    if (!genAI) {
      throw new Error('Gemini API not initialized');
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `For a ${currentSkillLevel} developer working on "${projectTitle}" using ${techStack},
recommend a structured learning path with:
1. Prerequisites to learn first
2. Core concepts to master
3. Advanced topics to explore
4. Recommended free resources (docs, tutorials, videos)

Keep it practical and specific to this project.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  },

  /**
   * Generate code snippet or starter template
   */
  generateCodeSnippet: async (feature: string, techStack: string) => {
    if (!genAI) {
      throw new Error('Gemini API not initialized');
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `Generate a clean, production-ready code snippet for: ${feature}
Using: ${techStack}

Include:
- Proper error handling
- TypeScript types (if applicable)
- Comments explaining key parts
- Best practices

Keep it concise but complete.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  },

  /**
   * Chat with AI about the project
   */
  chat: async (message: string, context?: string) => {
    if (!genAI) {
      throw new Error('Gemini API not initialized');
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = context
      ? `Context: ${context}\n\nUser: ${message}\n\nProvide a helpful, concise response as a coding mentor.`
      : message;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  },
};
