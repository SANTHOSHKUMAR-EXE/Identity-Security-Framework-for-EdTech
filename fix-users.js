// Run with: node fix-users.js
import fs from 'fs';

const USERS_FILE = './server/data/users.json';
const data = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));

data.users = data.users.map(user => {
  // Approve all teachers and fix bad email
  if (user.role === 'teacher') {
    user.approved = true;
    // Fix invalid email (was "Teacher 1")
    if (!user.email.includes('@')) {
      user.email = 'teacher@edtech.com';
    }
    console.log(`✅ Teacher approved: ${user.email}`);
  }

  // Disable MFA for admin so they can always log in
  if (user.role === 'admin') {
    user.mfaEnabled = false;
    user.mfaMethod = null;
    delete user.mfaSecret;
    delete user.mfaTempSecret;
    console.log(`✅ Admin MFA disabled: ${user.email}`);
  }

  return user;
});

fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
console.log('\n✅ Done. Users updated.');
console.log('\nLogin credentials:');
console.log('  Admin:   admin@edtech.com  / (your password)');
console.log('  Teacher: teacher@edtech.com / (your password)');
