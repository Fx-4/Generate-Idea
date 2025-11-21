// Test network connectivity to Google API
import https from 'https';
import http from 'http';

console.log('🌐 Testing network connectivity...\n');

// Test 1: Can we resolve DNS?
async function testDNS() {
  const dns = await import('dns');
  const { promises: dnsPromises } = dns;

  try {
    console.log('1️⃣ Testing DNS resolution...');
    const addresses = await dnsPromises.resolve4('generativelanguage.googleapis.com');
    console.log('✅ DNS works! IP addresses:', addresses);
    return true;
  } catch (error) {
    console.error('❌ DNS failed:', error.message);
    return false;
  }
}

// Test 2: Can we make HTTPS connection?
async function testHTTPS() {
  return new Promise((resolve) => {
    console.log('\n2️⃣ Testing HTTPS connection...');

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: '/',
      method: 'GET',
      timeout: 5000
    };

    const req = https.request(options, (res) => {
      console.log('✅ HTTPS connection works! Status:', res.statusCode);
      resolve(true);
    });

    req.on('error', (error) => {
      console.error('❌ HTTPS connection failed:', error.message);
      console.error('   Error code:', error.code);
      resolve(false);
    });

    req.on('timeout', () => {
      console.error('❌ Connection timeout');
      req.destroy();
      resolve(false);
    });

    req.end();
  });
}

// Test 3: Check proxy settings
function testProxy() {
  console.log('\n3️⃣ Checking proxy settings...');
  console.log('HTTP_PROXY:', process.env.HTTP_PROXY || 'not set');
  console.log('HTTPS_PROXY:', process.env.HTTPS_PROXY || 'not set');
  console.log('NO_PROXY:', process.env.NO_PROXY || 'not set');
}

// Test 4: Try with node-fetch
async function testWithNodeFetch() {
  console.log('\n4️⃣ Testing with direct fetch...');
  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + process.env.VITE_GEMINI_API_KEY);
    console.log('✅ Fetch works! Status:', response.status);
    if (response.ok) {
      const data = await response.json();
      console.log('✅ API is accessible! Available models:', data.models?.length || 0);
      if (data.models?.length > 0) {
        console.log('   First model:', data.models[0].name);
      }
    } else {
      const text = await response.text();
      console.log('⚠️ Response:', text.substring(0, 200));
    }
    return true;
  } catch (error) {
    console.error('❌ Fetch failed:', error.message);
    console.error('   Error code:', error.code);
    console.error('   Error cause:', error.cause?.message);
    return false;
  }
}

async function main() {
  await testDNS();
  await testHTTPS();
  testProxy();
  await testWithNodeFetch();

  console.log('\n' + '='.repeat(60));
  console.log('💡 Possible solutions:');
  console.log('1. Check your firewall/antivirus settings');
  console.log('2. Try disabling VPN if you have one');
  console.log('3. Check Windows proxy settings');
  console.log('4. Try using a different network');
  console.log('5. Check if corporate firewall is blocking Google APIs');
  console.log('='.repeat(60));
}

main();
