import express from 'express';
import bcrypt from 'bcryptjs';
import { authenticateToken, checkMFA } from '../middleware/auth.js';
import { users, saveUsers } from '../data/store.js';

const router = express.Router();

router.get('/me', authenticateToken, checkMFA, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { password, mfaSecret, ...userWithoutSensitive } = user;
  res.json({ user: userWithoutSensitive });
});

router.get('/', authenticateToken, checkMFA, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Access denied' });
  }

  const sanitizedUsers = users.map(({ password, mfaSecret, ...user }) => user);
  res.json({ users: sanitizedUsers });
});

router.put('/:id', authenticateToken, checkMFA, async (req, res) => {
  const { id } = req.params;
  const { name, role, password } = req.body;

  // Check permissions
  if (req.user.userId !== id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  const user = users.find(u => u.id === id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Update fields
  if (name) user.name = name;
  if (role && req.user.role === 'admin') user.role = role;
  if (password) {
    user.password = await bcrypt.hash(password, 10);
  }

  saveUsers();

  const { password: _, mfaSecret, ...userWithoutSensitive } = user;
  res.json({ user: userWithoutSensitive });
});

router.delete('/:id', authenticateToken, checkMFA, (req, res) => {
  const { id } = req.params;

  // Only admin can delete, or teacher can delete students
  if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Access denied' });
  }

  const userIndex = users.findIndex(u => u.id === id);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const userToDelete = users[userIndex];

  // Teachers can only delete students
  if (req.user.role === 'teacher' && userToDelete.role !== 'student') {
    return res.status(403).json({ error: 'Teachers can only delete students' });
  }

  // Prevent deleting yourself
  if (id === req.user.userId) {
    return res.status(400).json({ error: 'Cannot delete your own account' });
  }

  users.splice(userIndex, 1);
  saveUsers();

  res.json({ message: 'User deleted successfully' });
});

// Approve teacher (admin only)
router.post('/:id/approve', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const user = users.find(u => u.id === req.params.id);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (user.role !== 'teacher') {
    return res.status(400).json({ error: 'User is not a teacher' });
  }

  user.approved = true;
  saveUsers();

  res.json({ message: 'Teacher approved successfully', user: { id: user.id, email: user.email, approved: user.approved } });
});

// Get pending teachers (admin only)
router.get('/pending/teachers', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const pendingTeachers = users
    .filter(u => u.role === 'teacher' && !u.approved)
    .map(({ password, mfaSecret, ...user }) => user);

  res.json({ teachers: pendingTeachers });
});

export default router;
