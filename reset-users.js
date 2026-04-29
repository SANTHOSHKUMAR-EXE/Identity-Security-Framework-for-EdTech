import bcrypt from 'bcryptjs';
import fs from 'fs';

const USERS_FILE = './server/data/users.json';
const password = 'Santhosh2610#@';
const hash = await bcrypt.hash(password, 10);

const users = [
  {
    id: Date.now().toString(),
    email: 'santhoshkumar8848@gmail.com',
    password: hash,
    name: 'Santhosh Kumar',
    role: 'admin',
    approved: true,
    mfaEnabled: false,
    mfaMethod: null,
    createdAt: new Date().toISOString()
  },
  {
    id: (Date.now() + 1).toString(),
    email: 'kexhost@gmail.com',
    password: hash,
    name: 'Teacher',
    role: 'teacher',
    approved: true,
    mfaEnabled: false,
    mfaMethod: null,
    createdAt: new Date().toISOString()
  },
  {
    id: (Date.now() + 2).toString(),
    email: '25253@yenepoya.edu.in',
    password: hash,
    name: 'Santhosh Student',
    role: 'student',
    approved: true,
    mfaEnabled: false,
    mfaMethod: null,
    createdAt: new Date().toISOString()
  }
];

fs.writeFileSync(USERS_FILE, JSON.stringify({ users }, null, 2));
console.log('✅ Users reset successfully.');
console.log('   Admin:   santhoshkumar8848@gmail.com');
console.log('   Teacher: kexhost@gmail.com');
console.log('   Student: 25253@yenepoya.edu.in');
console.log('   Password (all): Santhosh2610#@');
