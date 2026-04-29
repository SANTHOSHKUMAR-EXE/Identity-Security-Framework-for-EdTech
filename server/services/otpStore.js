import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OTP_FILE = path.join(__dirname, '../data/otps.json');

// Shared OTP store - use a single Map instance, never reassign
export const otpStore = new Map();

// Load OTPs from file on startup - populate in-place
const loadOTPs = () => {
  try {
    if (fs.existsSync(OTP_FILE)) {
      const data = JSON.parse(fs.readFileSync(OTP_FILE, 'utf8'));
      for (const [key, value] of Object.entries(data)) {
        otpStore.set(key, value);
      }
      console.log(`📧 Loaded ${otpStore.size} OTPs from storage`);
    }
  } catch (error) {
    console.error('Error loading OTPs:', error);
  }
};

export const saveOTPs = () => {
  try {
    const obj = Object.fromEntries(otpStore);
    fs.writeFileSync(OTP_FILE, JSON.stringify(obj, null, 2));
  } catch (error) {
    console.error('Error saving OTPs:', error);
  }
};

// Initialize on module load
loadOTPs();
