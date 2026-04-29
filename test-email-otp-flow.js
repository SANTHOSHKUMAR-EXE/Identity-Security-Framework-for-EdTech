import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

async function testEmailOTPFlow() {
  try {
    console.log('🧪 Testing Email OTP Flow...\n');

    // Step 1: Login with email OTP user
    console.log('1. Attempting login...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'www.thesanthoshkumar@gmail.com', // User with Email OTP enabled
      password: 'password123'
    });

    if (loginResponse.data.mfaRequired && loginResponse.data.mfaMethod === 'email') {
      console.log('✅ MFA required, Email OTP method detected');
      console.log('📧 Message:', loginResponse.data.message);
      
      const tempToken = loginResponse.data.tempToken;
      
      // Step 2: Wait for user to enter OTP
      console.log('\n2. Please check your email and enter the 6-digit OTP:');
      
      // For testing, we'll simulate entering an OTP
      // In real scenario, user would enter this
      const otp = '123456'; // This should be the actual OTP from email
      
      console.log('3. Verifying OTP...');
      
      try {
        const verifyResponse = await axios.post(`${BASE_URL}/mfa/verify`, {
          token: otp,
          tempToken: tempToken,
          method: 'email'
        });
        
        console.log('✅ OTP verification successful!');
        console.log('🎉 Login complete, received JWT token');
        console.log('👤 User:', verifyResponse.data.user.email);
        
      } catch (verifyError) {
        console.log('❌ OTP verification failed:', verifyError.response?.data?.error);
        console.log('💡 This is expected if you used a dummy OTP. Use the real OTP from your email.');
      }
      
    } else {
      console.log('❌ Expected Email OTP but got:', loginResponse.data);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Run the test
testEmailOTPFlow();