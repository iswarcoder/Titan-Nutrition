const { db, admin } = require('../config/firebase');
const crypto = require('crypto');

// Authenticate requests using either Firebase ID tokens (when configured)
// or session tokens stored in the mock DB (development fallback).
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  let token = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.headers['x-session']) {
    token = req.headers['x-session'];
  }

  if (!token) return res.status(401).json({ error: 'Access token required' });

  try {
    if (admin && admin.auth && typeof admin.auth === 'function') {
      // Firebase Admin available — verify ID token
      const decoded = await admin.auth().verifyIdToken(token);
      req.user = decoded;
      return next();
    }

    // Development fallback: look up session in mock DB
    const sessionDoc = await db.collection('sessions').doc(token).get();
    if (!sessionDoc.exists) return res.status(403).json({ error: 'Invalid session token' });
    const session = sessionDoc.data();
    if (!session || !session.userId) return res.status(403).json({ error: 'Invalid session' });

    const userDoc = await db.collection('users').doc(session.userId).get();
    if (!userDoc.exists) return res.status(403).json({ error: 'User not found' });
    req.user = { id: userDoc.id, ...userDoc.data() };
    return next();
  } catch (err) {
    console.error('Auth error', err && err.message);
    return res.status(403).json({ error: 'Invalid token' });
  }
};

module.exports = { authenticateToken };