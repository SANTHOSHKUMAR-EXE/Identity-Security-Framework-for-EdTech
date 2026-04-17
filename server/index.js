import express from 'express';
import cors from 'cors';
import session from 'express-session';
import passport from 'passport';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import mfaRoutes from './routes/mfa.js';
import blockchainRoutes from './routes/blockchain.js';
import profileRoutes from './routes/profile.js';
import coursesRoutes from './routes/courses.js';
import quizzesRoutes from './routes/quizzes.js';
import messagesRoutes from './routes/messages.js';
import './config/passport.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

app.use(passport.initialize());
app.use(passport.session());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/mfa', mfaRoutes);
app.use('/api/blockchain', blockchainRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/quizzes', quizzesRoutes);
app.use('/api/messages', messagesRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Identity Security Framework API' });
});

app.use((err, req, res, next) => {
  console.error('💥 Unhandled error:', err);
  res.status(500).json({ 
    error: 'Internal server error', 
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

app.listen(PORT, () => {
  console.log('');
  console.log('🚀 ================================================');
  console.log('   EdTech Identity Security Framework');
  console.log('================================================');
  console.log(`✅ Server running on: http://localhost:${PORT}`);
  console.log(`✅ API Health Check: http://localhost:${PORT}/api/health`);
  console.log(`✅ Frontend URL: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
  console.log('');
  console.log('📡 Available Endpoints:');
  console.log('   POST /api/auth/register - User registration');
  console.log('   POST /api/auth/login - User login');
  console.log('   POST /api/mfa/setup - MFA setup');
  console.log('   POST /api/mfa/verify - MFA verification');
  console.log('');
  console.log('🔐 Email OTP Status:', process.env.SMTP_USER ? '✅ Configured' : '❌ Not configured (TOTP only)');
  console.log('================================================');
  console.log('');
});
