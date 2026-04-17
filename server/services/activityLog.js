import { activityLogs } from '../data/store.js';
import crypto from 'crypto';

export const logActivity = (userId, action, details = {}, req = null) => {
  const log = {
    id: crypto.randomUUID(),
    userId,
    action,
    details,
    ip: req?.ip || req?.connection?.remoteAddress || 'unknown',
    userAgent: req?.headers?.['user-agent'] || 'unknown',
    timestamp: new Date().toISOString()
  };

  activityLogs.push(log);
  
  // Keep only last 1000 logs per user to prevent memory issues
  const userLogs = activityLogs.filter(l => l.userId === userId);
  if (userLogs.length > 1000) {
    const oldestLog = userLogs[0];
    const index = activityLogs.indexOf(oldestLog);
    if (index > -1) activityLogs.splice(index, 1);
  }

  return log;
};

export const getUserActivityLogs = (userId, limit = 50) => {
  return activityLogs
    .filter(log => log.userId === userId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, limit);
};

export const getActivityLogsByDateRange = (userId, startDate, endDate) => {
  return activityLogs
    .filter(log => {
      const logDate = new Date(log.timestamp);
      return log.userId === userId && 
             logDate >= new Date(startDate) && 
             logDate <= new Date(endDate);
    })
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
};
