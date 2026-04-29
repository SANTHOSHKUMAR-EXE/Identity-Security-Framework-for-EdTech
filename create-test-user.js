import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

async function createTestUser() {
  try {
    console.log('🧪 Creating Test User for Email OTP...\n');

    // Step 1: Register a new user
    console.log('1. Registering new user...');
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, {
      email: 'test.otp@example.com',
      password: 'testpass123',
      name: 'Test OTP User',
      role: 'student'
    });

    console.log('✅ User registered successfully');
    console.log('📧 Email: test.otp@example.com');
    console.log('🔑 Password: testpass123');
    
    // Step 2: Login to get token
    console.log('\n2. Logging in to get token...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'test.otp@example.com',
      password: 'testpass123'
    });

    if (loginResponse.data.token) {
      console.log('✅ Login successful, got token');
      
      // Step 3: Setup Email OTP
      console.log('\n3. Setting up Email OTP...');
      const setupResponse = await axios.post(`${BASE_URL}/mfa/setup`, {
        method: 'email'
      }, {
        headers: {
          'Authorization': `Bearer ${loginResponse.data.token}`
        }
      });

      console.log('✅ Email OTP setup response:', setupResponse.data.message);
      console.log('\n📝 Test user is ready for Email OTP testing!');
      console.log('   Email: test.otp@example.com');
      console.log('   Password: testpass123');
      
    } else {
      console.log('❌ Login failed:', loginResponse.data);
    }

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

createTestUser();