import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const USERS_FILE = path.join(__dirname, 'users.json');

// Load users from JSON file
function loadUsers() {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf8');
      const parsed = JSON.parse(data);
      return parsed.users || [];
    }
  } catch (error) {
    console.error('Error loading users:', error);
  }
  return [];
}

// Save users to JSON file
export function saveUsers() {
  try {
    const data = JSON.stringify({ users }, null, 2);
    fs.writeFileSync(USERS_FILE, data, 'utf8');
    console.log('✅ Users saved to file');
  } catch (error) {
    console.error('❌ Error saving users:', error);
  }
}

export const users = loadUsers();
export const sessions = [];
export const activityLogs = [];
export const userSessions = new Map(); // userId -> [sessionIds]

console.log(`📂 Loaded ${users.length} users from storage`);
