import fs from 'fs';
import bcrypt from 'bcryptjs';

// Read current users
const usersData = JSON.parse(fs.readFileSync('server/data/users.json', 'utf8'));

// Create a test user with Email OTP
const testUser = {
  id: Date.now().toString(),
  email: 'emailotp.test@gmail.com',
  password: bcrypt.hashSync('password123', 10), // Hash the password
  name: 'Email OTP Test User',
  role: 'student',
  approved: true,
  mfaEnabled: true,
  mfaMethod: 'email',
  createdAt: new Date().toISOString()
};

// Add the user to the array
usersData.users.push(testUser);

// Write back to file
fs.writeFileSync('server/data/users.json', JSON.stringify(usersData, null, 2));

console.log('✅ Test user created successfully!');
console.log('📧 Email: emailotp.test@gmail.com');
console.log('🔑 Password: password123');
console.log('🔐 MFA Method: email');
console.log('✅ MFA Enabled: true');
console.log('\nYou can now test the Email OTP flow with these credentials.');