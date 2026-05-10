const express = require('express');
const cors = require('cors');
const path = require('path');
const { db } = require('./config/firebase');
const productsRouter = require('./routes/products');
const usersRouter = require('./routes/users');
const ordersRouter = require('./routes/orders');
const cartRouter = require('./routes/cart');
const adminImagesRouter = require('./routes/admin-images');
const authRouter = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve images from root-level images/ directory
app.use('/images', express.static(path.join(__dirname, '..', 'images')));

// Fallback: serve a real product image for any missing placeholder.jpg requests
app.get(['/images/placeholder.jpg', '/images/*/placeholder.jpg'], (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'images', 'products', 'creatine', 'muscleblaze_creatine_monohydrate_100g.jpeg'));
});

// Serve admin static files
app.use('/admin', express.static(path.join(__dirname, '..', 'admin')));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// SPA fallback to index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// Routes
app.use('/api/products', productsRouter);
app.use('/api/users', usersRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/cart', cartRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminImagesRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});