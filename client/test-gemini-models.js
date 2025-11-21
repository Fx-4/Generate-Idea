// Quick test script for Gemini models
// Run with: node test-gemini-models.js

import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

// Load .env file
dotenv.config();

const API_KEY = process.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.error('❌ VITE_GEMINI_API_KEY not found in .env file');
  process.exit(1);
}

console.log('🔑 API Key found:', API_KEY.substring(0, 10) + '...\n');

const genAI = new GoogleGenerativeAI(API_KEY);

const modelsToTest = [
  'gemini-pro',
  'gemini-1.5-pro',
  'gemini-1.5-flash',
  'gemini-1.5-flash-001',
  'gemini-1.5-pro-001',
  'models/gemini-pro',
  'models/gemini-1.5-pro',
  'models/gemini-1.5-flash',
];

async function testModel(modelName) {
  try {
    console.log(`Testing: ${modelName}`);
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent('Say hello');
    const response = await result.response;
    const text = response.text();
    console.log(`✅ ${modelName} - WORKS!`);
    console.log(`   Response: ${text.substring(0, 50)}...\n`);
    return modelName;
  } catch (error) {
    console.log(`❌ ${modelName} - ${error.message.substring(0, 100)}\n`);
    return null;
  }
}

async function main() {
  console.log('🚀 Testing Gemini API models...\n');

  let workingModel = null;

  for (const modelName of modelsToTest) {
    const result = await testModel(modelName);
    if (result && !workingModel) {
      workingModel = result;
    }
  }

  console.log('\n' + '='.repeat(60));
  if (workingModel) {
    console.log(`✅ SUCCESS! Working model found: "${workingModel}"`);
    console.log(`\nUpdate your gemini.ts to use: '${workingModel}'`);
  } else {
    console.log('❌ FAILED! No working models found.');
    console.log('\n💡 Solutions:');
    console.log('1. Generate new API key: https://aistudio.google.com/apikey');
    console.log('2. Make sure Gemini API is enabled in your project');
    console.log('3. Check API key restrictions (IP, referrer)');
    console.log('4. Try updating @google/generative-ai package');
  }
  console.log('='.repeat(60) + '\n');
}

main();
