// Debug script to see full error details
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.VITE_GEMINI_API_KEY;

console.log('🔍 API Key:', API_KEY);
console.log('🔍 API Key length:', API_KEY?.length);
console.log('');

const genAI = new GoogleGenerativeAI(API_KEY);

async function testSimple() {
  try {
    console.log('Testing gemini-1.5-flash...');
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    console.log('Sending request...');
    const result = await model.generateContent('Say hello in one word');

    console.log('Getting response...');
    const response = await result.response;
    const text = response.text();

    console.log('✅ SUCCESS!');
    console.log('Response:', text);
  } catch (error) {
    console.error('\n❌ FULL ERROR DETAILS:');
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
    console.error('Error object:', JSON.stringify(error, null, 2));

    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testSimple();
