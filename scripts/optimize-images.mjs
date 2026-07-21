/**
 * optimize-images.mjs
 * Batch converts public/images/ PNGs → WebP
 *
 * Resize targets (max-width) per display context:
 *   amenities  → 1600 px  (sticky half-viewport panel, ~50vw max ~800px CSS, but 2× for retina)
 *   editorial  → 2000 px  (large editorial grid column, up to 7/12 viewport wide)
 *   materials  → 1200 px  (1/3-grid card, ~400px CSS × 2 retina)
 *   services   → 1400 px  (full 1/3 tile, tall aspect, ~600px CSS × 2 retina)
 *   overlays   → 800 px   (decorative overlay, never full-bleed)
 *   default    → 1600 px
 *
 * WebP quality: 82 (excellent visual fidelity, typically 70-80% smaller than PNG)
 */

import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT      = path.resolve(__dirname, '..');
const IMG_DIR   = path.join(ROOT, 'public', 'images');

// Max width per subfolder
const MAX_WIDTH = {
  amenities: 1600,
  editorial: 2000,
  materials: 1200,
  services:  1400,
  overlays:  800,
};

const WEBP_QUALITY = 82;

// ─── Helpers ─────────────────────────────────────────────────────────────────
function formatBytes(bytes) {
  if (bytes < 1024)       return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function pct(before, after) {
  return `${Math.round((1 - after / before) * 100)}% smaller`;
}

// Collect all PNG/JPG files under IMG_DIR (non-recursive at folder level)
function collectImages() {
  const results = [];
  const folders = fs.readdirSync(IMG_DIR, { withFileTypes: true });
  for (const dirent of folders) {
    if (!dirent.isDirectory()) {
      // Root-level files (e.g. neighborhood-map.png)
      const full = path.join(IMG_DIR, dirent.name);
      if (/\.(png|jpe?g)$/i.test(dirent.name)) {
        results.push({ file: full, folder: '__root__' });
      }
      continue;
    }
    const sub = path.join(IMG_DIR, dirent.name);
    for (const fname of fs.readdirSync(sub)) {
      if (/\.(png|jpe?g)$/i.test(fname)) {
        results.push({ file: path.join(sub, fname), folder: dirent.name });
      }
    }
  }
  return results;
}

// ─── Main ────────────────────────────────────────────────────────────────────
async function run() {
  const images = collectImages();

  console.log(`\n${'─'.repeat(70)}`);
  console.log(` Image optimisation — ${images.length} source files found`);
  console.log(`${'─'.repeat(70)}\n`);

  const rows = [];

  for (const { file, folder } of images) {
    const maxW   = MAX_WIDTH[folder] ?? MAX_WIDTH.default ?? 1600;
    const srcBytes = fs.statSync(file).size;
    const srcMeta  = await sharp(file).metadata();
    const srcW     = srcMeta.width  ?? 0;
    const srcH     = srcMeta.height ?? 0;

    // Compute output dimensions (only shrink, never upscale)
    const scaleW   = srcW > maxW ? maxW / srcW : 1;
    const outW     = Math.round(srcW * scaleW);
    const outH     = Math.round(srcH * scaleW);

    // Output path: same dir, same basename, .webp extension
    const outFile  = file.replace(/\.(png|jpe?g)$/i, '.webp');

    await sharp(file)
      .resize(outW, outH, { fit: 'cover', withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY, effort: 5 })
      .toFile(outFile);

    const outBytes = fs.statSync(outFile).size;
    const basename = path.basename(file);
    const outname  = path.basename(outFile);

    rows.push({
      folder: folder === '__root__' ? 'images/' : `images/${folder}/`,
      src:    basename,
      dst:    outname,
      srcW, srcH, outW, outH,
      srcBytes, outBytes,
    });

    const arrow  = srcW !== outW ? `${srcW}×${srcH} → ${outW}×${outH}` : `${srcW}×${srcH} (unchanged)`;
    const sizes  = `${formatBytes(srcBytes)} → ${formatBytes(outBytes)} (${pct(srcBytes, outBytes)})`;
    console.log(`  ✅  ${folder}/${basename}`);
    console.log(`       Dimensions : ${arrow}`);
    console.log(`       Size       : ${sizes}\n`);
  }

  // Summary table
  const totalBefore = rows.reduce((s, r) => s + r.srcBytes, 0);
  const totalAfter  = rows.reduce((s, r) => s + r.outBytes, 0);
  console.log(`${'─'.repeat(70)}`);
  console.log(` TOTAL:  ${formatBytes(totalBefore)}  →  ${formatBytes(totalAfter)}  (${pct(totalBefore, totalAfter)})`);
  console.log(`${'─'.repeat(70)}\n`);

  // Emit a JSON map for the component-update step
  const mapPath = path.join(__dirname, 'webp-map.json');
  const map = {};
  for (const r of rows) {
    const srcRel = `/${r.folder}${r.src}`.replace(/\/+/g, '/');
    const dstRel = `/${r.folder}${r.dst}`.replace(/\/+/g, '/');
    map[srcRel] = dstRel;
  }
  fs.writeFileSync(mapPath, JSON.stringify(map, null, 2));
  console.log(` Wrote path map to scripts/webp-map.json\n`);
}

run().catch((e) => { console.error(e); process.exit(1); });
