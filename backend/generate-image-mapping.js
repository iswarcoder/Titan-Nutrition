const fs = require('fs');
const path = require('path');

const MOCK_DATA_FILE = path.join(__dirname, 'mock-data.json');
const IMAGE_MAP_FILE = path.join(__dirname, 'image-mapping.json');

if (!fs.existsSync(MOCK_DATA_FILE)) {
  console.error('mock-data.json not found');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(MOCK_DATA_FILE, 'utf8'));
const products = Array.isArray(data.products) ? data.products : [];

const mapping = {};
products.forEach(p => {
  mapping[p.name] = (p.images && p.images[0]) ? p.images[0] : 'images/placeholder.jpg';
});

fs.writeFileSync(IMAGE_MAP_FILE, JSON.stringify(mapping, null, 2));
console.log('Wrote image-mapping.json with', Object.keys(mapping).length, 'entries');
