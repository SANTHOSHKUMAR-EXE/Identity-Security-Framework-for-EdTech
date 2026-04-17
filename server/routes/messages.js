import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MESSAGES_FILE = path.join(__dirname, '../data/messages.json');

const router = express.Router();

let messages = [];

try {
  if (fs.existsSync(MESSAGES_FILE)) {
    messages = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8'));
  }
} catch (error) {
  console.error('Error loading messages:', error);
}

const saveMessages = () => {
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
};

// Get messages for a course
router.get('/course/:courseId', authenticateToken, (req, res) => {
  const courseMessages = messages
    .filter(m => m.courseId === req.params.courseId)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  res.json({ messages: courseMessages });
});

// Send message to course
router.post('/course/:courseId', authenticateToken, (req, res) => {
  const { content } = req.body;

  const message = {
    id: Date.now().toString(),
    courseId: req.params.courseId,
    senderId: req.user.userId,
    senderEmail: req.user.email,
    senderRole: req.user.role,
    content,
    createdAt: new Date().toISOString()
  };

  messages.push(message);
  saveMessages();

  res.status(201).json({ message });
});

// Get direct messages between two users
router.get('/direct/:userId', authenticateToken, (req, res) => {
  const directMessages = messages
    .filter(m =>
      m.type === 'direct' &&
      ((m.senderId === req.user.userId && m.recipientId === req.params.userId) ||
        (m.senderId === req.params.userId && m.recipientId === req.user.userId))
    )
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  res.json({ messages: directMessages });
});

// Send direct message
router.post('/direct/:userId', authenticateToken, (req, res) => {
  const { content } = req.body;

  const message = {
    id: Date.now().toString(),
    type: 'direct',
    senderId: req.user.userId,
    senderEmail: req.user.email,
    senderRole: req.user.role,
    recipientId: req.params.userId,
    content,
    read: false,
    createdAt: new Date().toISOString()
  };

  messages.push(message);
  saveMessages();

  res.status(201).json({ message });
});

// Mark message as read
router.put('/:id/read', authenticateToken, (req, res) => {
  const message = messages.find(m => m.id === req.params.id);

  if (!message) {
    return res.status(404).json({ error: 'Message not found' });
  }

  if (message.recipientId !== req.user.userId) {
    return res.status(403).json({ error: 'Not authorized' });
  }

  message.read = true;
  saveMessages();

  res.json({ message });
});

// Get unread count
router.get('/unread/count', authenticateToken, (req, res) => {
  const unreadCount = messages.filter(
    m => m.type === 'direct' && m.recipientId === req.user.userId && !m.read
  ).length;

  res.json({ count: unreadCount });
});

export default router;
