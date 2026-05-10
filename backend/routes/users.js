const express = require('express');
const { db } = require('../config/firebase');
const router = express.Router();

// Get user profile
router.get('/:uid', async (req, res) => {
  try {
    const doc = await db.collection('users').doc(req.params.uid).get();
    if (!doc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/:uid', async (req, res) => {
  try {
    await db.collection('users').doc(req.params.uid).update(req.body);
    res.json({ message: 'User updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;