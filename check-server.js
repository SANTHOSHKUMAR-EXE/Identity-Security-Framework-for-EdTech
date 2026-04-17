// Quick script to check if backend is running
import axios from 'axios';

const API_URL = 'http://localhost:5000';

async function checkServer() {
  console.log('🔍 Checking backend server...\n');

  try {
    // Check health endpoint
    console.log('1️⃣ Testing health endpoint...');
    const health = await axios.get(`${API_URL}/api/health`);
    console.log('   ✅ Health check passed:', health.data);

    // Test registration endpoint
    console.log('\n2️⃣ Testing registration endpoint...');
    const testUser = {
      name: 'Test User',
      email: `test${Date.now()}@example.com`,
      password: 'TestPassword123',
      role: 'student'
    };

    try {
      const register = await axios.post(`${API_URL}/api/auth/register`, testUser);
      console.log('   ✅ Registration endpoint working:', register.data);
    } catch (regError) {
      if (regError.response) {
        console.log('   ⚠️ Registration response:', regError.response.data);
      } else {
        throw regError;
      }
    }

    console.log('\n✅ Backend server is running correctly!');
    console.log('\n📝 If registration still fails in browser:');
    console.log('   1. Open browser console (F12)');
    console.log('   2. Check Network tab for errors');
    console.log('   3. Look for CORS or connection errors');
    console.log('   4. Make sure frontend is on http://localhost:5173\n');

  } catch (error) {
    console.log('❌ Backend server check failed!\n');
    
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 Server is not running!');
      console.log('\n   To fix:');
      console.log('   1. Open a terminal');
      console.log('   2. Run: npm run server');
      console.log('   3. Or run: npm run dev (starts both frontend and backend)\n');
    } else if (error.response) {
      console.log('   Error:', error.response.data);
    } else {
      console.log('   Error:', error.message);
    }
    
    process.exit(1);
  }
}

checkServer();
