// Detailed API test
import dotenv from 'dotenv';
dotenv.config();

const API_KEY = process.env.VITE_GEMINI_API_KEY;

console.log('Testing API Key:', API_KEY);
console.log('');

// Test 1: List models (basic API check)
async function testListModels() {
  console.log('1️⃣ Testing: List available models');
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

  try {
    const response = await fetch(url);
    console.log('   Status:', response.status, response.statusText);

    const data = await response.json();

    if (response.ok) {
      console.log('   ✅ Success! Available models:', data.models?.length);
      data.models?.slice(0, 5).forEach(model => {
        console.log('      -', model.name);
      });
      return data.models;
    } else {
      console.log('   ❌ Error:', data.error.message);
      console.log('   Status:', data.error.status);
      return null;
    }
  } catch (error) {
    console.log('   ❌ Fetch error:', error.message);
    return null;
  }
}

// Test 2: Try to generate content with a specific model
async function testGenerateContent(modelName = 'gemini-1.5-flash') {
  console.log(`\n2️⃣ Testing: Generate content with ${modelName}`);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${API_KEY}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: 'Say hello in one word'
          }]
        }]
      })
    });

    console.log('   Status:', response.status, response.statusText);

    const data = await response.json();

    if (response.ok) {
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      console.log('   ✅ Success! Response:', text);
      return true;
    } else {
      console.log('   ❌ Error:', data.error.message);
      console.log('   Status:', data.error.status);
      console.log('   Details:', JSON.stringify(data.error.details, null, 2));
      return false;
    }
  } catch (error) {
    console.log('   ❌ Fetch error:', error.message);
    console.log('   Cause:', error.cause?.message);
    return false;
  }
}

async function main() {
  const models = await testListModels();

  if (models && models.length > 0) {
    // Find a generative model to test
    const testModel = models.find(m =>
      m.name.includes('gemini') &&
      m.supportedGenerationMethods?.includes('generateContent')
    );

    if (testModel) {
      const modelName = testModel.name.replace('models/', '');
      await testGenerateContent(modelName);
    }
  } else {
    console.log('\n⚠️ Cannot test generation without valid models list');
    console.log('\n📋 Troubleshooting steps:');
    console.log('1. Go to: https://aistudio.google.com/apikey');
    console.log('2. Make sure you are logged in');
    console.log('3. Create a NEW API key (delete old one if needed)');
    console.log('4. Copy the ENTIRE key (39 characters)');
    console.log('5. Paste it in .env file');
    console.log('6. Make sure no extra spaces or quotes around the key');
    console.log('\n📋 Also check:');
    console.log('- Is Gemini API enabled in your Google Cloud Console?');
    console.log('- Are there any API key restrictions (IP, referrer)?');
    console.log('- Try creating key without any restrictions first');
  }
}

main();
