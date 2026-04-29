import express from 'express';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { authenticateToken } from '../middleware/auth.js';
import { users, saveUsers } from '../data/store.js';
import { sendOTPEmail } from '../services/email.js';
import { recordIdentityEvent } from '../services/blockchain.js';
import { otpStore, saveOTPs } from '../services/otpStore.js';

const router = express.Router();

router.post('/setup', authenticateToken, async (req, res) => {
  try {
    const { method } = req.body;
    console.log('🔍 MFA Setup Request:');
    console.log('   User ID from token:', req.user.userId);
    console.log('   Method:', method);
    console.log('   Total users in system:', users.length);
    console.log('   User IDs:', users.map(u => u.id));
    
    const user = users.find(u => u.id === req.user.userId);
    if (!user) {
      console.error('❌ User not found!');
      console.error('   Looking for ID:', req.user.userId);
      console.error('   Available users:', users.map(u => ({ id: u.id, email: u.email })));
      return res.status(404).json({ error: 'User not found' });
    }
    
    console.log('✅ User found:', user.email);

    if (method === 'email') {
      console.log('📧 Setting up Email OTP for:', user.email);
      
      // Generate a test OTP to verify email works
      const testOTP = crypto.randomInt(100000, 999999).toString();
      
      // Send verification email
      const emailResult = await sendOTPEmail(user.email, testOTP, user.name);
      
      if (!emailResult.success) {
        console.error('❌ Failed to send verification email:', emailResult.error);
        return res.status(500).json({ 
          error: 'Failed to send verification email', 
          details: emailResult.error 
        });
      }
      
      console.log('✅ Verification email sent successfully to:', user.email);
      
      // Store the test OTP temporarily for verification
      otpStore.set(user.id, {
        otp: testOTP,
        expiresAt: Date.now() + 5 * 60 * 1000,
        attempts: 0,
        isSetup: true
      });
      saveOTPs();
      console.log('🔑 SETUP OTP CODE (fallback):', testOTP, '- expires in 5 min');
      
      user.mfaMethod = 'email';
      user.mfaEnabled = false; // Will be enabled after verification
      saveUsers(); // Save to file
      
      return res.json({
        method: 'email',
        message: 'Verification email sent! Check your inbox and enter the code.',
        requiresVerification: true
      });
    }

    const secret = speakeasy.generateSecret({
      name: `EdTech IAM (${user.email})`,
      length: 32
    });

    user.mfaSecret = secret.base32;
    user.mfaTempSecret = secret.base32;
    user.mfaMethod = 'totp';
    saveUsers(); // Save to file

    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

    res.json({
      method: 'totp',
      secret: secret.base32,
      qrCode: qrCodeUrl
    });
  } catch (error) {
    console.error('❌ MFA setup error:', error);
    res.status(500).json({ error: 'MFA setup failed', details: error.message });
  }
});

router.post('/verify', async (req, res) => {
  try {
    const { token: mfaToken, tempToken, method } = req.body;
    console.log('🔍 MFA Verify Request:', { method, hasToken: !!mfaToken, hasTempToken: !!tempToken });

    let userId;
    if (tempToken) {
      const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
      userId = decoded.userId;
      console.log('✅ Temp token decoded, userId:', userId);
    } else if (req.headers.authorization) {
      const authToken = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(authToken, process.env.JWT_SECRET);
      userId = decoded.userId;
      console.log('✅ Auth token decoded, userId:', userId);
    } else {
      console.log('❌ No authentication token provided');
      return res.status(401).json({ error: 'Authentication required' });
    }

    const user = users.find(u => u.id === userId);
    if (!user) {
      console.log('❌ User not found for ID:', userId);
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('✅ User found:', user.email, 'MFA Method:', user.mfaMethod, 'MFA Enabled:', user.mfaEnabled);

    // Handle Email OTP verification
    if (method === 'email' || user.mfaMethod === 'email') {
      console.log('📧 Verifying Email OTP for user:', user.email);
      const storedOTP = otpStore.get(userId);
      console.log('📧 Stored OTP data:', storedOTP ? 'Found' : 'Not found');
      
      if (!storedOTP) {
        console.log('❌ No OTP found in store for user:', userId);
        return res.status(400).json({ error: 'No OTP found. Please request a new one.' });
      }

      if (Date.now() > storedOTP.expiresAt) {
        console.log('❌ OTP expired for user:', userId);
        otpStore.delete(userId);
        saveOTPs();
        return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
      }

      if (storedOTP.attempts >= 3) {
        console.log('❌ Too many OTP attempts for user:', userId);
        otpStore.delete(userId);
        saveOTPs();
        return res.status(400).json({ error: 'Too many attempts. Please request a new OTP.' });
      }

      console.log('🔍 Comparing OTP:', { provided: mfaToken, stored: storedOTP.otp });
      if (storedOTP.otp !== mfaToken) {
        storedOTP.attempts++;
        saveOTPs();
        console.log('❌ Invalid OTP attempt. Attempts left:', 3 - storedOTP.attempts);
        return res.status(401).json({ 
          error: 'Invalid OTP', 
          attemptsLeft: 3 - storedOTP.attempts 
        });
      }

      // OTP is valid
      console.log('✅ OTP verified successfully for user:', user.email);
      otpStore.delete(userId);
      saveOTPs();
      
      if (!user.mfaEnabled || storedOTP.isSetup) {
        user.mfaEnabled = true;
        user.mfaMethod = 'email';
        saveUsers(); // Save to file
        console.log('✅ Email MFA enabled for user:', user.email);
        
        // Record MFA enablement on blockchain
        await recordIdentityEvent({
          userId: user.id,
          eventType: 'mfa_enabled',
          metadata: {
            method: 'email',
            email: user.email
          },
          timestamp: new Date().toISOString()
        });
      }

      // Record successful MFA verification on blockchain
      await recordIdentityEvent({
        userId: user.id,
        eventType: 'mfa_verification_success',
        metadata: {
          method: 'email',
          email: user.email
        },
        timestamp: new Date().toISOString()
      });

      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role, mfaVerified: true },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      const { password: _, mfaSecret: __, ...userWithoutSensitive } = user;
      console.log('✅ Email OTP verification complete, sending token');
      return res.json({ token, user: userWithoutSensitive, verified: true });
    }

    // Handle TOTP verification
    if (!user.mfaSecret) {
      return res.status(404).json({ error: 'MFA not configured' });
    }

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token: mfaToken,
      window: 2
    });

    if (!verified) {
      return res.status(401).json({ error: 'Invalid MFA token' });
    }

    if (!user.mfaEnabled && user.mfaTempSecret) {
      user.mfaEnabled = true;
      delete user.mfaTempSecret;
      saveUsers(); // Save to file
      console.log('✅ TOTP MFA enabled for user:', user.email);
      
      // Record MFA enablement on blockchain
      await recordIdentityEvent({
        userId: user.id,
        eventType: 'mfa_enabled',
        metadata: {
          method: 'totp',
          email: user.email
        },
        timestamp: new Date().toISOString()
      });
    }

    // Record successful MFA verification on blockchain
    await recordIdentityEvent({
      userId: user.id,
      eventType: 'mfa_verification_success',
      metadata: {
        method: 'totp',
        email: user.email
      },
      timestamp: new Date().toISOString()
    });

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role, mfaVerified: true },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const { password: _, mfaSecret: __, ...userWithoutSensitive } = user;
    res.json({ token, user: userWithoutSensitive, verified: true });
  } catch (error) {
    console.error('❌ MFA verification error:', error);
    res.status(500).json({ error: 'MFA verification failed', details: error.message });
  }
});

router.post('/disable', authenticateToken, (req, res) => {
  try {
    const user = users.find(u => u.id === req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.mfaEnabled = false;
    delete user.mfaSecret;
    saveUsers(); // Save to file

    res.json({ message: 'MFA disabled successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to disable MFA' });
  }
});

router.post('/send-email-otp', async (req, res) => {
  try {
    const { email, tempToken } = req.body;

    let userId;
    if (tempToken) {
      const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
      userId = decoded.userId;
    } else {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    
    otpStore.set(userId, {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000,
      attempts: 0
    });
    saveOTPs();

    const emailResult = await sendOTPEmail(user.email, otp, user.name);

    if (!emailResult.success) {
      return res.status(500).json({ 
        error: 'Failed to send email', 
        details: emailResult.error 
      });
    }

    res.json({ 
      success: true, 
      message: 'OTP sent to your email',
      expiresIn: 300
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ error: 'Failed to send OTP', details: error.message });
  }
});

router.post('/verify-email-otp', async (req, res) => {
  try {
    const { otp, tempToken } = req.body;

    const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
    const userId = decoded.userId;

    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const storedOTP = otpStore.get(userId);
    
    if (!storedOTP) {
      return res.status(400).json({ error: 'No OTP found. Please request a new one.' });
    }

    if (Date.now() > storedOTP.expiresAt) {
      otpStore.delete(userId);
      saveOTPs();
      return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
    }

    if (storedOTP.attempts >= 3) {
      otpStore.delete(userId);
      saveOTPs();
      return res.status(400).json({ error: 'Too many attempts. Please request a new OTP.' });
    }

    if (storedOTP.otp !== otp) {
      storedOTP.attempts++;
      saveOTPs();
      return res.status(401).json({ 
        error: 'Invalid OTP', 
        attemptsLeft: 3 - storedOTP.attempts 
      });
    }

    otpStore.delete(userId);
    saveOTPs();

    if (!user.mfaEnabled) {
      user.mfaEnabled = true;
      user.mfaMethod = 'email';
      saveUsers(); // Save to file
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role, mfaVerified: true },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const { password: _, mfaSecret: __, ...userWithoutSensitive } = user;
    res.json({ token, user: userWithoutSensitive, verified: true });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ error: 'OTP verification failed', details: error.message });
  }
});

export default router;
