// Utility to test and list available Gemini models
import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export async function listAvailableModels() {
  if (!API_KEY) {
    console.error('❌ No API key found');
    return;
  }

  const genAI = new GoogleGenerativeAI(API_KEY);

  console.log('🔍 Testing different model names...\n');

  const modelsToTest = [
    'gemini-pro',
    'gemini-1.5-pro',
    'gemini-1.5-flash',
    'gemini-1.5-flash-latest',
    'gemini-1.5-pro-latest',
    'gemini-2.0-flash-exp',
    'models/gemini-pro',
    'models/gemini-1.5-pro',
    'models/gemini-1.5-flash',
  ];

  for (const modelName of modelsToTest) {
    try {
      console.log(`Testing: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent('Hello');
      const response = await result.response;
      console.log(`✅ ${modelName} - WORKS!`);
      console.log(`   Response: ${response.text().substring(0, 50)}...\n`);
      return modelName; // Return first working model
    } catch (error: any) {
      console.log(`❌ ${modelName} - ${error.message?.substring(0, 100)}\n`);
    }
  }

  console.log('❌ No working model found');
  return null;
}

// Test function
export async function testGeminiConnection() {
  console.log('🚀 Starting Gemini API test...\n');
  console.log('API Key:', API_KEY ? `${API_KEY.substring(0, 10)}...` : 'NOT FOUND');
  console.log('');

  const workingModel = await listAvailableModels();

  if (workingModel) {
    console.log(`\n✅ SUCCESS! Use this model: "${workingModel}"`);
  } else {
    console.log('\n❌ FAILED! No models are accessible with this API key.');
    console.log('\n💡 Possible solutions:');
    console.log('1. Generate a new API key at: https://makersuite.google.com/app/apikey');
    console.log('2. Check if your API key has restrictions (IP, referrer, etc.)');
    console.log('3. Verify your Google Cloud project has Gemini API enabled');
  }

  return workingModel;
}
