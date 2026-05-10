const express = require('express');
const { db } = require('../config/firebase');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get user orders (protected)
router.get('/:uid', authenticateToken, async (req, res) => {
  try {
    // allow users to fetch only their orders
    if (!req.user || (req.user.id && req.user.id !== req.params.uid)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const snapshot = await db.collection('orders')
      .where('userId', '==', req.params.uid)
      .orderBy('createdAt', 'desc')
      .get();

    const orders = [];
    snapshot.forEach(doc => {
      orders.push({ id: doc.id, ...doc.data() });
    });

    res.json({ orders });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create order
router.post('/', authenticateToken, async (req, res) => {
  try {
    const order = {
      ...req.body,
      userId: req.user.id || req.body.userId,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };
    const docRef = await db.collection('orders').add(order);
    res.json({ id: docRef.id, ...order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update order status
router.put('/:id', async (req, res) => {
  try {
    await db.collection('orders').doc(req.params.id).update(req.body);
    res.json({ message: 'Order updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;