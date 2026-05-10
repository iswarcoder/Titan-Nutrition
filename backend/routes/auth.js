const express = require('express');
const crypto = require('crypto');
const { db } = require('../config/firebase');
const router = express.Router();

const SECRET = process.env.AUTH_SECRET || 'dev-secret';

function hashPassword(pwd){
  return crypto.createHmac('sha256', SECRET).update(pwd||'').digest('hex');
}

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    // check existing
    const existing = await db.collection('users').where('email', '==', email).get();
    if (existing && existing.docs && existing.docs.length) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const user = {
      name: name || '',
      email,
      passwordHash: hashPassword(password),
      role: 'user',
      createdAt: new Date().toISOString()
    };

    const docRef = await db.collection('users').add(user);
    const userId = docRef.id || (docRef && docRef.id) || null;

    // create session
    const token = crypto.randomBytes(24).toString('hex');
    await db.collection('sessions').doc(token).set({ userId: userId, createdAt: new Date().toISOString() });

    res.json({ token, user: { id: userId, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error('Register error', err && err.message);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const snap = await db.collection('users').where('email', '==', email).get();
    const userDoc = (snap && snap.docs && snap.docs[0]) || null;
    if (!userDoc) return res.status(400).json({ error: 'Invalid credentials' });

    const user = userDoc.data();
    const userId = userDoc.id;
    const hash = hashPassword(password);
    if (user.passwordHash !== hash) return res.status(400).json({ error: 'Invalid credentials' });

    const token = crypto.randomBytes(24).toString('hex');
    await db.collection('sessions').doc(token).set({ userId, createdAt: new Date().toISOString() });

    res.json({ token, user: { id: userId, name: user.name, email: user.email, role: user.role || 'user' } });
  } catch (err) {
    console.error('Login error', err && err.message);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Logout
router.post('/logout', async (req, res) => {
  try {
    const token = req.headers['authorization'] && req.headers['authorization'].startsWith('Bearer ') ? req.headers['authorization'].split(' ')[1] : req.body.token || req.headers['x-session'];
    if (!token) return res.json({ message: 'No session token provided' });
    await db.collection('sessions').doc(token).delete();
    res.json({ message: 'Logged out' });
  } catch (err) {
    console.error('Logout error', err && err.message);
    res.status(500).json({ error: 'Logout failed' });
  }
});

module.exports = router;
