import bcrypt from 'bcryptjs';
import fs from 'fs';

// Read current users
const usersData = JSON.parse(fs.readFileSync('./server/data/users.json', 'utf8'));

// Check if admin already exists
const adminExists = usersData.users.find(u => u.role === 'admin');
if (adminExists) {
  console.log('❌ Admin user already exists:', adminExists.email);
  process.exit(1);
}

// Create admin user
const hashedPassword = await bcrypt.hash('admin123', 10);

const adminUser = {
  id: Date.now().toString(),
  email: 'admin@edtech.com',
  password: hashedPassword,
  name: 'Admin',
  role: 'admin',
  approved: true,
  mfaEnabled: false,
  mfaMethod: null,
  createdAt: new Date().toISOString()
};

usersData.users.push(adminUser);

// Save back to file
fs.writeFileSync('./server/data/users.json', JSON.stringify(usersData, null, 2));

console.log('✅ Admin user created successfully!');
console.log('📧 Email: admin@edtech.com');
console.log('🔑 Password: admin123');
console.log('');
console.log('You can now login with these credentials.');
console.log('MFA is disabled for this account.');
