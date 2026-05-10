const express = require('express');
const { db } = require('../config/firebase');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get user cart (protected)
router.get('/:uid', authenticateToken, async (req, res) => {
  try {
    if (!req.user || (req.user.id && req.user.id !== req.params.uid)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const doc = await db.collection('carts').doc(req.params.uid).get();
    if (!doc.exists) {
      return res.json({ items: [], total: 0 });
    }
    res.json(doc.data());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update cart (protected)
router.put('/:uid', authenticateToken, async (req, res) => {
  try {
    if (!req.user || (req.user.id && req.user.id !== req.params.uid)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await db.collection('carts').doc(req.params.uid).set(req.body);
    res.json({ message: 'Cart updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Clear cart (protected)
router.delete('/:uid', authenticateToken, async (req, res) => {
  try {
    if (!req.user || (req.user.id && req.user.id !== req.params.uid)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await db.collection('carts').doc(req.params.uid).delete();
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;