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

const ensureDir = (p) => { if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true }); };

const main = () => {
  if (!fs.existsSync(MOCK_DATA_FILE)) {
    console.error('mock-data.json missing'); process.exit(1);
  }
  const data = readJson(MOCK_DATA_FILE);
  const products = Array.isArray(data.products) ? data.products : [];

  if (!fs.existsSync(PHOTO_DIR)) {
    console.error('photo dir missing'); process.exit(1);
  }
  const files = fs.readdirSync(PHOTO_DIR).filter(f=>f.match(/\.(jpe?g|png|webp|gif)$/i));

  // Build file tokens
  const fileData = files.map(fname => {
    const basename = path.parse(fname).name;
    return { fname, basename, tokens: tokenize(basename), slug: slugify(basename) };
  });

  // Mark files that were already copied into frontend images
  const usedFiles = new Set();
  // scan frontend images products folder for filenames
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach(entry => {
      const full = path.join(dir, entry);
      if (fs.statSync(full).isDirectory()) return walk(full);
      usedFiles.add(entry);
    });
  };
  walk(FRONTEND_IMG_ROOT);

  const mapping = {};

  // scoring function (lower threshold than advanced matcher)
  const scoreMatch = (prod, f) => {
    let score = 0;
    const prodTokens = new Set([...tokenize(prod.name), ...tokenize(prod.brand||''), ...tokenize(prod.category||''), ...tokenize(prod.size||'')]);
    prodTokens.forEach(t => { if (f.tokens.includes(t)) score += 2; });
    if (prod.brand) {
      const b = prod.brand.toLowerCase().replace(/[^a-z0-9]+/g,'');
      if (f.slug.includes(b)) score += 5;
    }
    const sim = similarity(prod.name, f.basename);
    score += Math.round(sim * 5);
    if (prod.size) {
      const num = (prod.size.match(/([0-9]+(\.[0-9]+)?)/) || [null])[1];
      if (num && f.basename.includes(num)) score += 2;
    }
    if (f.basename.toLowerCase().includes(prod.name.toLowerCase().split(' ')[0])) score += 1;
    return score;
  };

  for (const p of products) {
    const current = p.images && p.images[0] ? p.images[0] : '';
    if (current && !current.startsWith('http') && current !== 'images/placeholder.jpg') {
      mapping[p.name] = current; // already local
      continue;
    }

    // find best file among those not used
    let best = null; let bestScore = 0;
    for (const f of fileData) {
      if (usedFiles.has(f.fname)) continue;
      const s = scoreMatch(p, f);
      if (s > bestScore) { bestScore = s; best = f; }
    }

    if (best && bestScore >= 3) {
      const categorySlug = slugify(p.category || 'misc');
      const destDir = path.join(FRONTEND_IMG_ROOT, categorySlug);
      ensureDir(destDir);
      const ext = path.extname(best.fname) || '.jpg';
      const base = slugify(`${p.brand || ''} ${p.name} ${p.size || ''}`);
      let newName = `${base}${ext}`;
      let suffix = 1;
      while (fs.existsSync(path.join(destDir, newName))) {
        newName = `${base}_${suffix}${ext}`; suffix++;
      }
      try {
        fs.copyFileSync(path.join(PHOTO_DIR, best.fname), path.join(destDir, newName));
        usedFiles.add(best.fname);
        const rel = path.join('images','products', categorySlug, newName).replace(/\\/g, '/');
        p.images = [rel];
        mapping[p.name] = rel;
        console.log(`Auto-assigned ${best.fname} -> ${p.name} (score ${bestScore})`);
      } catch (err) {
        console.error('copy failed', err.message);
      }
    } else {
      mapping[p.name] = 'images/placeholder.jpg';
      p.images = [ 'images/placeholder.jpg' ];
      console.log(`Left placeholder for ${p.name} (bestScore ${bestScore})`);
    }
  }

  writeJson(MOCK_DATA_FILE, { products });
  writeJson(IMAGE_MAP_FILE, mapping);
  console.log('Applied best-match auto-assignments and updated mock-data.json and image-mapping.json');
};

main();
