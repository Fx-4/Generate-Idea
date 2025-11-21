// Safe Gemini Service with fallback
let geminiService: any;

try {
  // Try to import the real Gemini service
  const geminiModule = await import('./gemini');
  geminiService = geminiModule.geminiService;
  console.log('✅ Using real Gemini AI service');
} catch (error) {
  console.warn('⚠️ Gemini AI package not found, using fallback');
  console.log('💡 Install with: npm install @google/generative-ai');

  // Use fallback
  const fallbackModule = await import('./gemini-fallback');
  geminiService = fallbackModule.geminiService;
}

export { geminiService };
