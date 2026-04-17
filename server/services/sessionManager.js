import { userSessions } from '../data/store.js';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export const createSession = (userId, token, req) => {
  const sessionId = crypto.randomUUID();
  const session = {
    id: sessionId,
    userId,
    token,
    ip: req?.ip || req?.connection?.remoteAddress || 'unknown',
    userAgent: req?.headers?.['user-agent'] || 'unknown',
    device: parseUserAgent(req?.headers?.['user-agent']),
    location: 'Unknown', // Can be enhanced with IP geolocation
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
  };

  // Store session
  if (!userSessions.has(userId)) {
    userSessions.set(userId, []);
  }
  userSessions.get(userId).push(session);

  // Clean up expired sessions
  cleanupExpiredSessions(userId);

  return session;
};

export const getUserSessions = (userId) => {
  const sessions = userSessions.get(userId) || [];
  return sessions.filter(s => new Date(s.expiresAt) > new Date());
};

export const updateSessionActivity = (userId, token) => {
  const sessions = userSessions.get(userId) || [];
  const session = sessions.find(s => s.token === token);
  if (session) {
    session.lastActive = new Date().toISOString();
  }
};

export const deleteSession = (userId, sessionId) => {
  const sessions = userSessions.get(userId) || [];
  const index = sessions.findIndex(s => s.id === sessionId);
  if (index > -1) {
    sessions.splice(index, 1);
    return true;
  }
  return false;
};

export const deleteAllUserSessions = (userId, exceptSessionId = null) => {
  const sessions = userSessions.get(userId) || [];
  if (exceptSessionId) {
    const filtered = sessions.filter(s => s.id === exceptSessionId);
    userSessions.set(userId, filtered);
    return sessions.length - filtered.length;
  } else {
    const count = sessions.length;
    userSessions.set(userId, []);
    return count;
  }
};

export const verifySession = (userId, token) => {
  const sessions = userSessions.get(userId) || [];
  const session = sessions.find(s => s.token === token);
  
  if (!session) return false;
  if (new Date(session.expiresAt) < new Date()) {
    deleteSession(userId, session.id);
    return false;
  }
  
  updateSessionActivity(userId, token);
  return true;
};

const cleanupExpiredSessions = (userId) => {
  const sessions = userSessions.get(userId) || [];
  const validSessions = sessions.filter(s => new Date(s.expiresAt) > new Date());
  userSessions.set(userId, validSessions);
};

const parseUserAgent = (userAgent) => {
  if (!userAgent) return { browser: 'Unknown', os: 'Unknown', device: 'Unknown' };
  
  let browser = 'Unknown';
  let os = 'Unknown';
  let device = 'Desktop';

  // Detect browser
  if (userAgent.includes('Chrome')) browser = 'Chrome';
  else if (userAgent.includes('Firefox')) browser = 'Firefox';
  else if (userAgent.includes('Safari')) browser = 'Safari';
  else if (userAgent.includes('Edge')) browser = 'Edge';
  else if (userAgent.includes('Opera')) browser = 'Opera';

  // Detect OS
  if (userAgent.includes('Windows')) os = 'Windows';
  else if (userAgent.includes('Mac')) os = 'macOS';
  else if (userAgent.includes('Linux')) os = 'Linux';
  else if (userAgent.includes('Android')) os = 'Android';
  else if (userAgent.includes('iOS')) os = 'iOS';

  // Detect device type
  if (userAgent.includes('Mobile') || userAgent.includes('Android') || userAgent.includes('iPhone')) {
    device = 'Mobile';
  } else if (userAgent.includes('Tablet') || userAgent.includes('iPad')) {
    device = 'Tablet';
  }

  return { browser, os, device };
};

export const getCurrentSessionId = (userId, token) => {
  const sessions = userSessions.get(userId) || [];
  const session = sessions.find(s => s.token === token);
  return session?.id || null;
};
