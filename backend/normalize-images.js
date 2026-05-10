const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.join(__dirname, '..');
const FRONTEND_IMG_ROOT = path.join(PROJECT_ROOT, 'frontend');
const MOCK_DATA_FILE = path.join(__dirname, 'mock-data.json');

if (!fs.existsSync(MOCK_DATA_FILE)) {
  console.error('mock-data.json not found at', MOCK_DATA_FILE);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(MOCK_DATA_FILE, 'utf8'));
const products = Array.isArray(data.products) ? data.products : [];

const placeholder = 'images/placeholder.jpg';

const isLocalImageExists = (imgPath) => {
  if (!imgPath || typeof imgPath !== 'string') return false;
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) return false;
  // Resolve relative to frontend root
  const candidate = path.join(FRONTEND_IMG_ROOT, imgPath.replace(/^\//, ''));
  return fs.existsSync(candidate);
};

let changed = 0;
products.forEach(p => {
  if (!p.images || !Array.isArray(p.images) || p.images.length === 0) {
    p.images = [placeholder];
    changed++;
    return;
  }

  const img = p.images[0];
  if (!isLocalImageExists(img)) {
    p.images = [placeholder];
    changed++;
  }
});

if (changed > 0) {
  fs.writeFileSync(MOCK_DATA_FILE, JSON.stringify({ products }, null, 2));
  console.log(`Normalized ${changed} product images to placeholder and updated mock-data.json`);
} else {
  console.log('No normalization needed; all product images are local and present');
}
