import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

async function createEmailOTPUser() {
  try {
    console.log('🧪 Creating Email OTP Test User...\n');

    // Step 1: Register a new user
    console.log('1. Registering new user...');
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, {
      email: 'test.emailotp@gmail.com',
      password: 'password123',
      name: 'Email OTP Test User',
      role: 'student'
    });

    console.log('✅ User registered:', registerResponse.data.user.email);

    // Step 2: Login to get token
    console.log('2. Logging in...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'test.emailotp@gmail.com',
      password: 'password123'
    });

    const token = loginResponse.data.token;
    console.log('✅ Login successful, got token');

    // Step 3: Setup Email OTP
    console.log('3. Setting up Email OTP...');
    const setupResponse = await axios.post(`${BASE_URL}/mfa/setup`, {
      method: 'email'
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ Email OTP setup initiated');
    console.log('📧 Message:', setupResponse.data.message);

    // Step 4: Verify the setup OTP (you'll need to check email)
    console.log('\n4. Please check your email for the verification code and run the verification...');
    console.log('💡 Use this command to verify: node verify-setup-otp.js [OTP_CODE]');
    
    // Save the user info for testing
    console.log('\n📝 Test user created:');
    console.log('   Email: test.emailotp@gmail.com');
    console.log('   Password: password123');
    console.log('   Token:', token);

  } catch (error) {
    console.error('❌ Failed to create user:', error.response?.data || error.message);
  }
}

createEmailOTPUser();