const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const FRONTEND_IMAGES = path.join(ROOT, 'frontend', 'images', 'products');
const PHOTO_DIR = path.join(ROOT, 'photo');
const MOCK_DATA = path.join(ROOT, 'backend', 'mock-data.json');
const PLACEHOLDER = 'images/placeholder.jpg';

const catMap = {
  'whey protein': 'whey_protein',
  'isolate': 'isolate',
  'creatine': 'creatine',
  'mass gainer': 'mass_gainer',
  'pre-workout': 'pre_workout',
  'pre workout': 'pre_workout',
  'eaa/bcaa': 'bcaa',
  'eaa': 'bcaa',
  'bcaa': 'bcaa',
  'fat burner': 'fat_burner',
  'multivitamins': 'multivitamins',
  'omega 3': 'omega3',
  'snacks': 'snacks',
  'miscellaneous': 'misc',
  'vitamins': 'multivitamins'
};

function normalize(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_');
}

function walk(dir) {
  const list = [];
  if (!fs.existsSync(dir)) return list;
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const fp = path.join(dir, f);
    const stat = fs.statSync(fp);
    if (stat.isDirectory()) list.push(...walk(fp));
    else list.push(fp);
  }
  return list;
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function relFromFrontend(absPath) {
  const rel = path.relative(path.join(ROOT, 'frontend'), absPath).split(path.sep).join('/');
  return rel;
}

function chooseBestImage(product, candidates, usedSet) {
  const brand = normalize(product.brand || '');
  let name = String(product.name || '').toLowerCase();
  // remove brand from name if present
  if (product.brand) {
    const re = new RegExp(product.brand, 'ig');
    name = name.replace(re, '');
  }
  const tokens = normalize(name).split('_').filter(Boolean);
  const sizeTokens = normalize(product.size || '').split('_').filter(Boolean);
  const allTokens = [...new Set([...tokens, ...sizeTokens, brand])].filter(Boolean);

  let best = null;
  let bestScore = -1;

  for (const c of candidates) {
    const fname = path.basename(c).toLowerCase();
    if (usedSet.has(c)) continue; // prefer unused images
    let score = 0;
    for (const t of allTokens) {
      if (!t) continue;
      if (fname.includes(t)) score += 2;
    }
    // small bonus for brand match
    if (brand && fname.includes(brand)) score += 3;
    // bonus if size appears
    for (const s of sizeTokens) if (s && fname.includes(s)) score += 1;
    // prefer same category folder (if product path contains category string)
    if (c.includes(normalize(product.category || ''))) score += 1;

    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }

  return { best, bestScore };
}

function standardFilename(product, ext) {
  const brand = normalize(product.brand || 'brand');
  let name = String(product.name || '').toLowerCase();
  if (product.brand) {
    const re = new RegExp(product.brand, 'ig');
    name = name.replace(re, '');
  }
  const nameNorm = normalize(name);
  const size = normalize(product.size || '').replace(/_/, '_');
  const base = [brand, nameNorm, size].filter(Boolean).join('_');
  return `${base}.${ext}`;
}

function categoryFolder(product) {
  const key = String(product.category || '').toLowerCase();
  return catMap[key] || 'misc';
}

function main() {
  if (!fs.existsSync(MOCK_DATA)) {
    console.error('mock-data.json not found at', MOCK_DATA);
    process.exit(1);
  }

  const raw = fs.readFileSync(MOCK_DATA, 'utf8');
  const data = JSON.parse(raw);
  const products = data.products || [];

  // gather candidate images from frontend images and photo folder
  const frontendImages = walk(FRONTEND_IMAGES).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  const photoImages = walk(PHOTO_DIR).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  const candidates = [...new Set([...frontendImages, ...photoImages])];

  const used = new Set();
  let matched = 0;
  let updated = 0;
  let missing = 0;

  for (const p of products) {
    const { best, bestScore } = chooseBestImage(p, candidates, used);
    let assignedRel = PLACEHOLDER;
    if (best && bestScore >= 3) {
      // create standardized filename in category folder
      const ext = path.extname(best).replace('.', '') || 'jpg';
      const category = categoryFolder(p);
      const destDir = path.join(ROOT, 'frontend', 'images', 'products', category);
      ensureDir(destDir);
      let newName = standardFilename(p, ext);
      let destAbs = path.join(destDir, newName);
      let counter = 1;
      while (fs.existsSync(destAbs) && path.resolve(destAbs) !== path.resolve(best)) {
        // avoid overwriting different file; append suffix
        newName = standardFilename(p, ext).replace(`.${ext}`, `_${counter}.${ext}`);
        destAbs = path.join(destDir, newName);
        counter++;
      }

      try {
        if (best.startsWith(PHOTO_DIR)) {
          // copy from photo folder
          fs.copyFileSync(best, destAbs);
        } else {
          // rename/move existing frontend image
          try {
            fs.renameSync(best, destAbs);
          } catch (err) {
            // fallback to copy
            fs.copyFileSync(best, destAbs);
          }
        }
        used.add(best);
        assignedRel = path.join('images', 'products', category, newName).split(path.sep).join('/');
        matched++;
      } catch (err) {
        console.warn('Failed to move/copy image for', p.name, err.message);
      }
    } else {
      // try to use existing product images if any
      if (p.images && p.images.length) {
        const candidate = p.images.find(i => i && i !== 'images/placeholder.jpg');
        if (candidate) assignedRel = candidate;
      }
    }

    if (assignedRel === PLACEHOLDER) missing++;

    // write back to product images array
    p.images = [assignedRel];
    updated++;
  }

  // save updated mock-data.json
  fs.writeFileSync(MOCK_DATA, JSON.stringify({ products }, null, 2), 'utf8');

  console.log('Image sync complete.');
  console.log('Products processed:', products.length);
  console.log('Matched images:', matched);
  console.log('Missing images (using placeholder):', missing);
  console.log('Updated', MOCK_DATA);
}

main();
