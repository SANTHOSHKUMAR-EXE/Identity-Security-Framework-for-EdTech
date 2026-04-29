import fs from 'fs';

const USERS_FILE = './server/data/users.json';
const data = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));

data.users = data.users.map(u => {
  if (u.role === 'student') {
    u.email = 'santhoshkumar8848@gmail.com'; // Real Gmail that can receive OTP
    console.log('✅ Student email updated to: santhoshkumar8848@gmail.com');
  }
  return u;
});

fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
console.log('Done.');
