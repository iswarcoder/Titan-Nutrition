const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

const PROJECT_ROOT = path.join(__dirname, '..');
const PHOTO_DIR = path.join(PROJECT_ROOT, 'photo');
const FRONTEND_IMG_ROOT = path.join(PROJECT_ROOT, 'frontend');
const FRONTEND_IMG_PRODUCTS = path.join(FRONTEND_IMG_ROOT, 'images', 'products');
const MOCK_DATA_FILE = path.join(__dirname, 'mock-data.json');
const IMAGE_MAP_FILE = path.join(__dirname, 'image-mapping.json');

const readJson = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const writeJson = (p, data) => fs.writeFileSync(p, JSON.stringify(data, null, 2));

const slugify = (s) => s.toString().toLowerCase()
  .replace(/&/g, 'and')
  .replace(/[^a-z0-9]+/g, '_')
  .replace(/^_+|_+$/g, '')
  .replace(/_+/g, '_');

const ensureDir = (p) => { if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true }); };

// List available photo files
router.get('/files', (req, res) => {
  if (!fs.existsSync(PHOTO_DIR)) return res.json([]);
  const files = fs.readdirSync(PHOTO_DIR).filter(f => f.match(/\.(jpe?g|png|webp|gif)$/i));
  res.json(files);
});

// List products (from mock-data.json)
router.get('/products', (req, res) => {
  if (!fs.existsSync(MOCK_DATA_FILE)) return res.status(404).json({ error: 'mock-data.json missing' });
  const data = readJson(MOCK_DATA_FILE);
  res.json(data.products || []);
});

// Assign a photo file to a product (copy into frontend images and update mock-data.json)
router.post('/assign', express.json(), (req, res) => {
  const { productId, filename } = req.body || {};
  if (!productId || !filename) return res.status(400).json({ error: 'productId and filename required' });

  const src = path.join(PHOTO_DIR, filename);
  if (!fs.existsSync(src)) return res.status(404).json({ error: 'source file not found' });

  if (!fs.existsSync(MOCK_DATA_FILE)) return res.status(404).json({ error: 'mock-data.json missing' });
  const data = readJson(MOCK_DATA_FILE);
  const products = data.products || [];
  const prodIndex = products.findIndex(p => String(p.id) === String(productId));
  if (prodIndex === -1) return res.status(404).json({ error: 'product not found' });

  const product = products[prodIndex];
  const categorySlug = slugify(product.category || 'misc');
  const destDir = path.join(FRONTEND_IMG_PRODUCTS, categorySlug);
  ensureDir(destDir);

  // sanitize filename and choose unique name
  const ext = path.extname(filename).toLowerCase() || '.jpg';
  const base = slugify(`${product.brand || ''} ${product.name} ${product.size || ''}`);
  let newName = `${base}${ext}`;
  let suffix = 1;
  while (fs.existsSync(path.join(destDir, newName))) {
    newName = `${base}_${suffix}${ext}`;
    suffix++;
  }

  const dest = path.join(destDir, newName);
  try {
    fs.copyFileSync(src, dest);
  } catch (err) {
    return res.status(500).json({ error: 'copy failed', details: err.message });
  }

  const rel = path.join('images', 'products', categorySlug, newName).replace(/\\/g, '/');
  products[prodIndex].images = [rel];

  // write updated mock data and regenerate mapping
  writeJson(MOCK_DATA_FILE, { products });
  const mapping = {};
  products.forEach(p => mapping[p.name] = (p.images && p.images[0]) ? p.images[0] : 'images/placeholder.jpg');
  writeJson(IMAGE_MAP_FILE, mapping);

  res.json({ ok: true, path: rel });
});

module.exports = router;
