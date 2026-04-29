import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import passport from 'passport';
import { assessLoginRisk, determineAuthFactors } from '../utils/riskAssessment.js';
import { users, saveUsers } from '../data/store.js';
import { sendOTPEmail } from '../services/email.js';
import { recordIdentityEvent } from '../services/blockchain.js';
import { otpStore, saveOTPs } from '../services/otpStore.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    console.log('📝 Registration attempt:', { email: req.body.email, name: req.body.name, role: req.body.role });
    
    const { email, password, name, role, adminSecretKey } = req.body;

    // Validate input
    if (!email || !password || !name) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Admin registration requires secret key
    if (role === 'admin') {
      if (!adminSecretKey || adminSecretKey !== process.env.ADMIN_SECRET_KEY) {
        console.log('❌ Invalid admin secret key');
        return res.status(403).json({ error: 'Invalid admin secret key' });
      }
    }

    // Teacher registration requires approval (set approved: false)
    const approved = role === 'teacher' ? false : true;

    // Check if user exists
    if (users.find(u => u.email === email)) {
      console.log('❌ User already exists:', email);
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    let hashedPassword;
    try {
      hashedPassword = await bcrypt.hash(password, 10);
      console.log('✅ Password hashed successfully');
    } catch (hashError) {
      console.error('❌ Password hashing error:', hashError);
      return res.status(500).json({ 
        error: 'Password hashing failed', 
        details: hashError.message 
      });
    }

    // Create user
    const user = {
      id: Date.now().toString(),
      email,
      password: hashedPassword,
      name,
      role: role || 'student',
      approved,
      mfaEnabled: false,
      mfaMethod: null,
      createdAt: new Date().toISOString()
    };

    users.push(user);
    saveUsers(); // Save to file
    console.log('✅ User registered successfully:', email);
    console.log('   Total users:', users.length);

    // Record on blockchain
    await recordIdentityEvent({
      userId: user.id,
      eventType: 'account_created',
      metadata: {
        email: user.email,
        name: user.name,
        role: user.role
      },
      timestamp: new Date().toISOString()
    });

    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json({ user: userWithoutPassword });
  } catch (error) {
    console.error('❌ Registration error:', error);
    console.error('   Stack:', error.stack);
    res.status(500).json({ 
      error: 'Registration failed', 
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, loginContext, role } = req.body;

    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if role matches (for role-specific login pages) - warn but don't block
    if (role && user.role !== role) {
      return res.status(401).json({ error: `This account is registered as a ${user.role}. Please use the ${user.role} login portal.` });
    }

    // Check if teacher is approved
    if (user.role === 'teacher' && !user.approved) {
      return res.status(403).json({ error: 'Your teacher account is pending approval. Please contact an administrator.' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const riskAssessment = assessLoginRisk(loginContext || {});
    const requiredFactors = determineAuthFactors(riskAssessment.level);

    // Only trigger MFA if the user has explicitly enabled it
    // Risk assessment is recorded but does NOT force MFA on users without it configured
    if (user.mfaEnabled && user.mfaMethod) {
      console.log('🔐 MFA Required for user:', user.email, 'Method:', user.mfaMethod);
      
      const tempToken = jwt.sign(
        { userId: user.id, mfaRequired: true },
        process.env.JWT_SECRET,
        { expiresIn: '10m' }
      );

      if (user.mfaMethod === 'email') {
        console.log('📧 Generating Email OTP for login:', user.email);
        const otp = crypto.randomInt(100000, 999999).toString();
        
        otpStore.set(user.id, {
          otp,
          expiresAt: Date.now() + 5 * 60 * 1000,
          attempts: 0
        });
        saveOTPs();
        console.log('📧 OTP stored for user:', user.id);
        console.log('🔑 OTP CODE (fallback):', otp, '- expires in 5 min');

        // Send email but don't block login if it fails - OTP is stored regardless
        sendOTPEmail(user.email, otp, user.name).then(result => {
          console.log('📧 Email send result:', result.success ? 'Success' : result.error);
        });

        return res.json({
          mfaRequired: true,
          mfaMethod: 'email',
          tempToken,
          riskAssessment,
          requiredFactors,
          message: 'OTP sent to your email'
        });
      }

      return res.json({
        mfaRequired: true,
        mfaMethod: user.mfaMethod,
        tempToken,
        riskAssessment,
        requiredFactors
      });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role, mfaVerified: true },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Record successful login on blockchain
    await recordIdentityEvent({
      userId: user.id,
      eventType: 'login_success',
      metadata: {
        email: user.email,
        riskLevel: riskAssessment.level,
        mfaUsed: false
      },
      timestamp: new Date().toISOString()
    });

    const { password: _, ...userWithoutPassword } = user;
    res.json({ token, user: userWithoutPassword, riskAssessment });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ error: 'Login failed', details: error.message });
  }
});

router.get('/sso/oauth2', passport.authenticate('oauth2'));

router.get('/callback',
  passport.authenticate('oauth2', { failureRedirect: '/login' }),
  (req, res) => {
    const token = jwt.sign(
      { userId: req.user.profile.id, email: req.user.profile.email, mfaVerified: false },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.redirect(`${process.env.CLIENT_URL}/auth/callback?token=${token}`);
  }
);

router.post('/logout', (req, res) => {
  req.logout(() => {
    res.json({ message: 'Logged out successfully' });
  });
});

export default router;
