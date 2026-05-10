const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.join(__dirname, '..');
const PHOTO_DIR = path.join(PROJECT_ROOT, 'photo');
const FRONTEND_IMG_ROOT = path.join(PROJECT_ROOT, 'frontend', 'images', 'products');
const MOCK_DATA_FILE = path.join(__dirname, 'mock-data.json');
const IMAGE_MAP_FILE = path.join(__dirname, 'image-mapping.json');

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const writeJson = (p, data) => fs.writeFileSync(p, JSON.stringify(data, null, 2));

const slugify = (s) => s.toString().toLowerCase()
  .replace(/&/g, 'and')
  .replace(/[^a-z0-9]+/g, '_')
  .replace(/^_+|_+$/g, '')
  .replace(/_+/g, '_');

const tokenize = (s) => {
  if (!s) return [];
  return s.toString().toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter(t => t.length > 1 && !['jpg','jpeg','png','img','image','photo','whatsapp'].includes(t));
}

const ensureDir = (p) => { if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true }); };

const main = async () => {
  if (!fs.existsSync(MOCK_DATA_FILE)) {
    console.error('mock-data.json not found at', MOCK_DATA_FILE);
    process.exit(1);
  }

  const data = readJson(MOCK_DATA_FILE);
  const products = Array.isArray(data.products) ? data.products : [];

  if (!fs.existsSync(PHOTO_DIR)) {
    console.error('Photo directory not found at', PHOTO_DIR);
    process.exit(1);
  }

  const files = fs.readdirSync(PHOTO_DIR).filter(f => f.match(/\.(jpe?g|png|webp|gif)$/i));
  console.log(`Found ${files.length} image files in ${PHOTO_DIR}`);

  // Build product tokens
  const productTokens = products.map(p => {
    const tokens = new Set();
    tokenize(p.name).forEach(t => tokens.add(t));
    tokenize(p.brand).forEach(t => tokens.add(t));
    tokenize(p.category).forEach(t => tokens.add(t));
    tokenize(p.size).forEach(t => tokens.add(t));
    return { id: p.id, name: p.name, brand: p.brand, category: p.category, size: p.size, tokens: Array.from(tokens) };
  });

  const usedFiles = new Set();
  const mapping = {};

  ensureDir(FRONTEND_IMG_ROOT);

  // Scoring function: count token overlaps, add weight for brand and size tokens
  const scoreMatch = (product, fileTokens) => {
    let score = 0;
    const prodTokens = product.tokens;
    prodTokens.forEach(t => { if (fileTokens.includes(t)) score += 2; });
    // brand match bonus
    if (product.brand) {
      const b = product.brand.toLowerCase();
      if (fileTokens.includes(b) || fileTokens.includes(b.replace(/\s+/g, ''))) score += 5;
    }
    // size match (look for numbers like 1kg, 2kg, 2.4kg, 1kg etc.)
    if (product.size) {
      const sizeToken = product.size.toLowerCase().replace(/\s+/g, '');
      if (fileTokens.includes(sizeToken) || fileTokens.some(t => t.includes(sizeToken))) score += 3;
      // naked numbers
      const num = product.size.match(/([0-9]+(\.[0-9]+)?)/);
      if (num) {
        const n = num[1];
        if (fileTokens.includes(n)) score += 1;
      }
    }
    // partial substring matches
    if (fileTokens.join(' ').includes(product.name.toLowerCase().split(' ')[0])) score += 1;
    return score;
  };

  // Pre-tokenize files
  const fileData = files.map(fname => ({ fname, tokens: tokenize(fname) }));

  // For each product, find best file
  for (const prod of productTokens) {
    let best = null;
    let bestScore = 0;
    for (const f of fileData) {
      if (usedFiles.has(f.fname)) continue;
      const s = scoreMatch(prod, f.tokens);
      if (s > bestScore) { bestScore = s; best = f; }
    }

    if (best && bestScore > 0) {
      // Determine destination
      const categorySlug = slugify(prod.category || 'misc');
      const destDir = path.join(FRONTEND_IMG_ROOT, categorySlug);
      ensureDir(destDir);

      // create sanitized filename
      const sizePart = prod.size ? '_' + slugify(prod.size) : '';
      const baseName = slugify(`${prod.brand || ''} ${prod.name}${sizePart}`);
      let ext = path.extname(best.fname).toLowerCase();
      if (!ext) ext = '.jpg';
      let newName = `${baseName}${ext}`;
      let suffix = 1;
      while (fs.existsSync(path.join(destDir, newName))) {
        newName = `${baseName}_${suffix}${ext}`;
        suffix++;
      }

      const src = path.join(PHOTO_DIR, best.fname);
      const dest = path.join(destDir, newName);
      try {
        fs.copyFileSync(src, dest);
        usedFiles.add(best.fname);
        const relPath = path.join('images', 'products', categorySlug, newName).replace(/\\/g, '/');
        mapping[prod.name] = relPath;
        // Update product images in mock data
        const prodIndex = products.findIndex(p => p.id === prod.id || p.name === prod.name);
        if (prodIndex > -1) {
          products[prodIndex].images = [relPath];
        }
        console.log(`Matched ${best.fname} -> ${relPath} (score ${bestScore})`);
      } catch (err) {
        console.error('Error copying file', src, dest, err.message);
      }
    } else {
      // No match found
      mapping[prod.name] = products.find(p => p.name === prod.name).images && products.find(p => p.name === prod.name).images.length ? products.find(p => p.name === prod.name).images[0] : 'images/placeholder.jpg';
      // ensure placeholder remains
      if (!products.find(p => p.name === prod.name).images || products.find(p => p.name === prod.name).images.length === 0) {
        const prodIndex = products.findIndex(p => p.name === prod.name);
        if (prodIndex > -1) products[prodIndex].images = ['images/placeholder.jpg'];
      }
      console.log(`No match for product: ${prod.name}`);
    }
  }

  // Save updated mock-data.json
  const updated = { products };
  writeJson(MOCK_DATA_FILE, updated);
  writeJson(IMAGE_MAP_FILE, mapping);
  console.log('Updated mock-data.json and wrote image-mapping.json');
};

main().catch(err => { console.error(err); process.exit(1); });
