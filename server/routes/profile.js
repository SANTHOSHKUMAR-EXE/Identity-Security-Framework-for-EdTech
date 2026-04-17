import express from 'express';
import bcrypt from 'bcryptjs';
import { authenticateToken } from '../middleware/auth.js';
import { users, saveUsers } from '../data/store.js';
import { logActivity, getUserActivityLogs } from '../services/activityLog.js';
import { 
  getUserSessions, 
  deleteSession, 
  deleteAllUserSessions,
  getCurrentSessionId 
} from '../services/sessionManager.js';
import { sendEmail } from '../services/email.js';

const router = express.Router();

// Change Password
router.post('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = users.find(u => u.id === req.user.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const validPassword = await bcrypt.compare(currentPassword, user.password);
    if (!validPassword) {
      logActivity(user.id, 'password_change_failed', { reason: 'Invalid current password' }, req);
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Validate new password
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    saveUsers(); // Save to file

    // Log activity
    logActivity(user.id, 'password_changed', {}, req);

    // Send email notification
    try {
      await sendEmail(user.email, 'Password Changed', `
        <h2>Password Changed</h2>
        <p>Your password was successfully changed.</p>
        <p>If you didn't make this change, please contact support immediately.</p>
        <p>Time: ${new Date().toLocaleString()}</p>
      `);
    } catch (emailError) {
      console.error('Failed to send password change email:', emailError);
    }

    // Optionally logout all other sessions
    const currentSessionId = getCurrentSessionId(user.id, req.headers.authorization?.split(' ')[1]);
    deleteAllUserSessions(user.id, currentSessionId);

    res.json({ 
      message: 'Password changed successfully',
      loggedOutOtherSessions: true
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// Upload Profile Picture
router.post('/upload-picture', authenticateToken, async (req, res) => {
  try {
    const { image } = req.body; // Base64 encoded image
    const user = users.find(u => u.id === req.user.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Validate image (basic validation)
    if (!image || !image.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Invalid image format' });
    }

    // Check size (limit to 5MB)
    const sizeInBytes = (image.length * 3) / 4;
    if (sizeInBytes > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image size must be less than 5MB' });
    }

    user.profilePicture = image;
    saveUsers(); // Save to file
    logActivity(user.id, 'profile_picture_updated', {}, req);

    const { password: _, mfaSecret: __, ...userWithoutSensitive } = user;
    res.json({ 
      message: 'Profile picture updated successfully',
      user: userWithoutSensitive
    });
  } catch (error) {
    console.error('Upload picture error:', error);
    res.status(500).json({ error: 'Failed to upload picture' });
  }
});

// Delete Profile Picture
router.delete('/delete-picture', authenticateToken, async (req, res) => {
  try {
    const user = users.find(u => u.id === req.user.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    delete user.profilePicture;
    saveUsers(); // Save to file
    logActivity(user.id, 'profile_picture_deleted', {}, req);

    const { password: _, mfaSecret: __, ...userWithoutSensitive } = user;
    res.json({ 
      message: 'Profile picture deleted successfully',
      user: userWithoutSensitive
    });
  } catch (error) {
    console.error('Delete picture error:', error);
    res.status(500).json({ error: 'Failed to delete picture' });
  }
});

// Get Activity Logs
router.get('/activity-logs', authenticateToken, (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const logs = getUserActivityLogs(req.user.userId, limit);
    res.json({ logs });
  } catch (error) {
    console.error('Get activity logs error:', error);
    res.status(500).json({ error: 'Failed to fetch activity logs' });
  }
});

// Get Active Sessions
router.get('/sessions', authenticateToken, (req, res) => {
  try {
    const sessions = getUserSessions(req.user.userId);
    const currentToken = req.headers.authorization?.split(' ')[1];
    const currentSessionId = getCurrentSessionId(req.user.userId, currentToken);

    const sessionsWithCurrent = sessions.map(session => ({
      ...session,
      isCurrent: session.id === currentSessionId,
      token: undefined // Don't send token to client
    }));

    res.json({ sessions: sessionsWithCurrent });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// Delete Specific Session
router.delete('/sessions/:sessionId', authenticateToken, (req, res) => {
  try {
    const { sessionId } = req.params;
    const currentToken = req.headers.authorization?.split(' ')[1];
    const currentSessionId = getCurrentSessionId(req.user.userId, currentToken);

    // Prevent deleting current session
    if (sessionId === currentSessionId) {
      return res.status(400).json({ error: 'Cannot delete current session. Use logout instead.' });
    }

    const deleted = deleteSession(req.user.userId, sessionId);
    
    if (deleted) {
      logActivity(req.user.userId, 'session_deleted', { sessionId }, req);
      res.json({ message: 'Session deleted successfully' });
    } else {
      res.status(404).json({ error: 'Session not found' });
    }
  } catch (error) {
    console.error('Delete session error:', error);
    res.status(500).json({ error: 'Failed to delete session' });
  }
});

// Delete All Other Sessions
router.delete('/sessions', authenticateToken, (req, res) => {
  try {
    const currentToken = req.headers.authorization?.split(' ')[1];
    const currentSessionId = getCurrentSessionId(req.user.userId, currentToken);

    const deletedCount = deleteAllUserSessions(req.user.userId, currentSessionId);
    
    logActivity(req.user.userId, 'all_sessions_deleted', { count: deletedCount }, req);
    
    res.json({ 
      message: `${deletedCount} session(s) deleted successfully`,
      deletedCount
    });
  } catch (error) {
    console.error('Delete all sessions error:', error);
    res.status(500).json({ error: 'Failed to delete sessions' });
  }
});

export default router;
