import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { recordIdentityEvent, verifyIdentityRecord, getIdentityHistory } from '../services/blockchain.js';

const router = express.Router();

router.post('/record', authenticateToken, async (req, res) => {
  try {
    const { eventType, metadata } = req.body;
    
    const record = await recordIdentityEvent({
      userId: req.user.userId,
      eventType,
      metadata,
      timestamp: new Date().toISOString()
    });

    res.json({ record });
  } catch (error) {
    res.status(500).json({ error: 'Failed to record on blockchain' });
  }
});

router.get('/verify/:recordId', authenticateToken, async (req, res) => {
  try {
    const { recordId } = req.params;
    const verification = await verifyIdentityRecord(recordId);
    
    res.json({ verification });
  } catch (error) {
    res.status(500).json({ error: 'Verification failed' });
  }
});

router.get('/history/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (req.user.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const history = await getIdentityHistory(userId);
    res.json({ history });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

export default router;
