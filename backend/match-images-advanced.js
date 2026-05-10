const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.join(__dirname, '..');
const PHOTO_DIR = path.join(PROJECT_ROOT, 'photo');
const FRONTEND_IMG_ROOT = path.join(PROJECT_ROOT, 'frontend', 'images', 'products');
const MOCK_DATA_FILE = path.join(__dirname, 'mock-data.json');
const IMAGE_MAP_FILE = path.join(__dirname, 'image-mapping.json');

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const writeJson = (p, data) => fs.writeFileSync(p, JSON.stringify(data, null, 2));

const slugify = (s) => s ? s.toString().toLowerCase()
  .replace(/&/g, 'and')
  .replace(/[^a-z0-9]+/g, '_')
  .replace(/^_+|_+$/g, '')
  .replace(/_+/g, '_') : '';

const tokenize = (s) => {
  if (!s) return [];
  return s.toString().toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter(t => t.length > 1 && !['jpg','jpeg','png','img','image','photo','whatsapp'].includes(t));
};

const ensureDir = (p) => { if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true }); };

// Levenshtein distance
function levenshtein(a, b) {
  if (!a || !b) return Math.max(a? a.length:0, b? b.length:0);
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i-1] === b[j-1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i-1][j] + 1, dp[i][j-1] + 1, dp[i-1][j-1] + cost);
    }
  }
  return dp[m][n];
}

const similarity = (a, b) => {
  if (!a || !b) return 0;
  const s = slugify(a), t = slugify(b);
  const d = levenshtein(s, t);
  const max = Math.max(s.length, t.length);
  if (max === 0) return 1;
  return 1 - (d / max);
};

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

  const productObjects = products.map(p => {
    const tokens = new Set();
    tokenize(p.name).forEach(t => tokens.add(t));
    tokenize(p.brand).forEach(t => tokens.add(t));
    tokenize(p.category).forEach(t => tokens.add(t));
    tokenize(p.size).forEach(t => tokens.add(t));
    return { id: p.id, name: p.name, brand: p.brand, category: p.category, size: p.size, tokens: Array.from(tokens), slug: slugify(p.name) };
  });

  const fileData = files.map(fname => {
    const basename = path.parse(fname).name;
    const tokens = tokenize(basename);
    return { fname, basename, tokens, slug: slugify(basename) };
  });

  const usedFiles = new Set();
  const mapping = {};

  ensureDir(FRONTEND_IMG_ROOT);

  const scoreMatch = (prod, f) => {
    let score = 0;
    // token overlap
    prod.tokens.forEach(t => { if (f.tokens.includes(t)) score += 3; });
    // brand exact match bonus
    if (prod.brand) {
      const b = prod.brand.toLowerCase().replace(/[^a-z0-9]+/g, '');
      if (f.slug.includes(b) || f.tokens.includes(b)) score += 8;
      if (f.basename.toLowerCase().includes(b)) score += 6;
    }
    // name similarity
    const sim = similarity(prod.slug, f.slug);
    score += Math.round(sim * 6);
    // size numeric match
    if (prod.size) {
      const num = (prod.size.match(/([0-9]+(\.[0-9]+)?)/) || [null])[1];
      if (num && f.basename.includes(num)) score += 3;
    }
    // partial substring
    if (f.basename.toLowerCase().includes(prod.name.toLowerCase().split(' ')[0])) score += 2;
    // small boost for 'whey' in both
    if (prod.category && f.tokens.includes(prod.category.toLowerCase().replace(/[^a-z0-9]+/g,''))) score += 1;
    return score;
  };

  for (const prod of productObjects) {
    let best = null;
    let bestScore = 0;
    for (const f of fileData) {
      if (usedFiles.has(f.fname)) continue;
      const s = scoreMatch(prod, f);
      if (s > bestScore) { bestScore = s; best = f; }
    }

    if (best && bestScore >= 5) {
      const categorySlug = slugify(prod.category || 'misc');
      const destDir = path.join(FRONTEND_IMG_ROOT, categorySlug);
      ensureDir(destDir);
      const sizePart = prod.size ? '_' + slugify(prod.size) : '';
      const baseName = slugify(`${prod.brand || ''} ${prod.name}${sizePart}`);
      let ext = path.extname(best.fname).toLowerCase(); if (!ext) ext = '.jpg';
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
        const prodIndex = products.findIndex(p => p.id === prod.id || p.name === prod.name);
        if (prodIndex > -1) {
          products[prodIndex].images = [relPath];
        }
        console.log(`Matched ${best.fname} -> ${relPath} (score ${bestScore})`);
      } catch (err) {
        console.error('Error copying', src, err.message);
      }
    } else {
      // leave current image or placeholder
      const existing = products.find(p => p.name === prod.name);
      mapping[prod.name] = existing && existing.images && existing.images.length ? existing.images[0] : 'images/placeholder.jpg';
      if (!existing.images || existing.images.length === 0) {
        const idx = products.findIndex(p => p.name === prod.name);
        if (idx > -1) products[idx].images = ['images/placeholder.jpg'];
      }
      console.log(`No confident match for ${prod.name} (bestScore ${best ? bestScore : 0})`);
    }
  }

  writeJson(MOCK_DATA_FILE, { products });
  writeJson(IMAGE_MAP_FILE, mapping);
  console.log('Advanced matching finished, mock-data.json and image-mapping.json updated');
};

main().catch(err => { console.error(err); process.exit(1); });
