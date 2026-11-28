/**
 * scripts/ingest-skins.mjs
 * Ingests all 64x64 PNG skins from data/skins/v1 into a deterministic catalog.
 * Outputs:
 *  - data/skins/v1/manifest.json
 *  - src/lib/skin/catalog/v1.generated.ts
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { inflateSync } from 'node:zlib';

const DATA_DIR = path.resolve('data/skins/v1');
const MANIFEST_PATH = path.join(DATA_DIR, 'manifest.json');
const GENERATED_TS_PATH = path.resolve('src/lib/skin/catalog/v1.generated.ts');

// Minimal PNG Decoder for Ingest
function readUint32BE(buf, offset) {
  return buf.readUInt32BE(offset);
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePng(buf) {
  let width = 0;
  let height = 0;
  const idatParts = [];
  let offset = 8; // skip signature

  while (offset + 8 <= buf.length) {
    const len = readUint32BE(buf, offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + len;

    if (type === 'IHDR') {
      width = readUint32BE(buf, dataStart);
      height = readUint32BE(buf, dataStart + 4);
    } else if (type === 'IDAT') {
      idatParts.push(buf.subarray(dataStart, dataEnd));
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4; // skip CRC
  }

  const decompressed = inflateSync(Buffer.concat(idatParts));
  const bpp = 4;
  const rowBytes = width * bpp;
  const rgba = Buffer.alloc(width * height * 4);

  let priorRow = Buffer.alloc(rowBytes, 0);
  const currentRow = Buffer.alloc(rowBytes, 0);
  let decOffset = 0;

  for (let y = 0; y < height; y++) {
    const filter = decompressed[decOffset++];
    for (let x = 0; x < rowBytes; x++) {
      const raw = decompressed[decOffset++];
      const left = x >= bpp ? currentRow[x - bpp] : 0;
      const up = priorRow[x];
      const upLeft = x >= bpp ? priorRow[x - bpp] : 0;

      let val = 0;
      if (filter === 0) val = raw;
      else if (filter === 1) val = (raw + left) & 0xff;
      else if (filter === 2) val = (raw + up) & 0xff;
      else if (filter === 3) val = (raw + Math.floor((left + up) / 2)) & 0xff;
      else if (filter === 4) val = (raw + paeth(left, up, upLeft)) & 0xff;

      currentRow[x] = val;
    }
    currentRow.copy(rgba, y * rowBytes);
    currentRow.copy(priorRow);
  }

  return { width, height, rgba };
}

// Metadata registry for the 12 starters
const STARTER_METAS = {
  'cyber-blade': {
    label: 'Cyber Blade',
    baseSkinHex: '#f1c27d',
    elements: ['Cyber'],
    classes: ['Warrior'],
    tags: ['cyber', 'neon', 'katana', 'armor', 'blade'],
    rarity: 'rare',
    minStage: 0,
  },
  'neon-netrunner': {
    label: 'Neon Netrunner',
    baseSkinHex: '#ffdbac',
    elements: ['Cyber'],
    classes: ['Hacker'],
    tags: ['hacker', 'neon', 'netrunner', 'visor', 'slim'],
    rarity: 'epic',
    minStage: 0,
  },
  'void-archmage': {
    label: 'Void Archmage',
    baseSkinHex: '#e0ac69',
    elements: ['Void'],
    classes: ['Mage'],
    tags: ['void', 'mage', 'robes', 'dark', 'arcane'],
    rarity: 'rare',
    minStage: 0,
  },
  'shadow-stalker': {
    label: 'Shadow Stalker',
    baseSkinHex: '#c68642',
    elements: ['Void'],
    classes: ['Ranger'],
    tags: ['void', 'ranger', 'cloak', 'stealth', 'hood'],
    rarity: 'rare',
    minStage: 0,
  },
  'inferno-vanguard': {
    label: 'Inferno Vanguard',
    baseSkinHex: '#f1c27d',
    elements: ['Inferno'],
    classes: ['Warrior'],
    tags: ['inferno', 'warrior', 'molten', 'heavy-armor'],
    rarity: 'rare',
    minStage: 0,
  },
  'solar-pyromancer': {
    label: 'Solar Pyromancer',
    baseSkinHex: '#ffdbac',
    elements: ['Inferno'],
    classes: ['Mage'],
    tags: ['inferno', 'mage', 'solar', 'flame', 'slim'],
    rarity: 'epic',
    minStage: 0,
  },
  'solana-paladin': {
    label: 'Solana Paladin',
    baseSkinHex: '#f1c27d',
    elements: ['Solana'],
    classes: ['Warrior'],
    tags: ['solana', 'paladin', 'crypto', 'emerald', 'plate'],
    rarity: 'legend',
    minStage: 0,
  },
  'emerald-strider': {
    label: 'Emerald Strider',
    baseSkinHex: '#ffdbac',
    elements: ['Solana'],
    classes: ['Ranger'],
    tags: ['solana', 'ranger', 'strider', 'forest', 'agile'],
    rarity: 'rare',
    minStage: 0,
  },
  'glitch-phantom': {
    label: 'Glitch Phantom',
    baseSkinHex: '#cbd5e1',
    elements: ['Glitch'],
    classes: ['Hacker'],
    tags: ['glitch', 'hacker', 'phantom', 'corrupted', 'cyber'],
    rarity: 'epic',
    minStage: 0,
  },
  'overclock-mech': {
    label: 'Overclock Mech',
    baseSkinHex: '#cbd5e1',
    elements: ['Glitch'],
    classes: ['Cyborg'],
    tags: ['glitch', 'cyborg', 'mech', 'overclock', 'robot'],
    rarity: 'epic',
    minStage: 0,
  },
  'chrome-sentinel': {
    label: 'Chrome Sentinel',
    baseSkinHex: '#94a3b8',
    elements: ['Cyber'],
    classes: ['Cyborg'],
    tags: ['cyber', 'cyborg', 'chrome', 'android', 'sentinel'],
    rarity: 'rare',
    minStage: 0,
  },
  'seraph-guardian': {
    label: 'Seraph Guardian',
    baseSkinHex: '#ffdbac',
    elements: ['Angel'],
    classes: ['Warrior'],
    tags: ['angel', 'divine', 'seraph', 'gold', 'ancient', 'halo'],
    rarity: 'legend',
    minStage: 6,
  },
};

// Check if pixel is transparent
function isTransparent(rgba, x, y) {
  const idx = (y * 64 + x) * 4;
  return rgba[idx + 3] === 0;
}

// Convert RGBA to hex '#RRGGBBAA'
function toHex(r, g, b, a) {
  const rh = r.toString(16).padStart(2, '0');
  const gh = g.toString(16).padStart(2, '0');
  const bh = b.toString(16).padStart(2, '0');
  const ah = a.toString(16).padStart(2, '0');
  return `#${rh}${gh}${bh}${ah}`;
}

export function runIngest() {
  if (!fs.existsSync(DATA_DIR)) {
    console.error(`Data directory not found: ${DATA_DIR}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.png'))
    .sort();

  console.log(`Ingesting ${files.length} skins from ${DATA_DIR}...`);

  const packedAssets = [];

  for (const filename of files) {
    const slug = filename.replace(/\.png$/, '');
    const metaConfig = STARTER_METAS[slug] || {
      label: slug
        .split('-')
        .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
        .join(' '),
      elements: ['Cyber'],
      classes: ['Warrior'],
      tags: [slug],
      rarity: 'common',
      minStage: 0,
    };

    const filePath = path.join(DATA_DIR, filename);
    const pngBuffer = fs.readFileSync(filePath);
    let { width, height, rgba } = decodePng(pngBuffer);

    // 1. Legacy 64x32 expansion if needed
    if (width === 64 && height === 32) {
      const expanded = Buffer.alloc(64 * 64 * 4, 0);
      rgba.copy(expanded, 0, 0, 64 * 32 * 4);
      // Copy Right Leg -> Left Leg (16, 48)
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const srcIdx = ((16 + y) * 64 + (0 + x)) * 4;
          const dstIdx = ((48 + y) * 64 + (16 + x)) * 4;
          expanded.copy(expanded, dstIdx, srcIdx, srcIdx + 4);
        }
      }
      // Copy Right Arm -> Left Arm (32, 48)
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const srcIdx = ((16 + y) * 64 + (40 + x)) * 4;
          const dstIdx = ((48 + y) * 64 + (32 + x)) * 4;
          expanded.copy(expanded, dstIdx, srcIdx, srcIdx + 4);
        }
      }
      rgba = expanded;
      height = 64;
    }

    if (width !== 64 || height !== 64) {
      throw new Error(`Invalid dimensions for ${filename}: ${width}x${height} (must be 64x64)`);
    }

    // 2. Check Alex (3px) vs Steve (4px)
    // Check right arm (54..55, 20..31) and left arm (46..47, 52..63)
    let isSlim = true;
    for (let y = 20; y <= 31; y++) {
      if (!isTransparent(rgba, 54, y) || !isTransparent(rgba, 55, y)) {
        isSlim = false;
        break;
      }
    }
    if (isSlim) {
      for (let y = 52; y <= 63; y++) {
        if (!isTransparent(rgba, 46, y) || !isTransparent(rgba, 47, y)) {
          isSlim = false;
          break;
        }
      }
    }

    const originalArmModel = isSlim ? 'slim' : 'classic';

function normalizeSlimBox(rgba, x0, y0) {
  // A. Caps (rows y0..y0+3)
  for (let y = y0; y < y0 + 4; y++) {
    const rowBuf = Buffer.alloc(16 * 4);
    rgba.copy(rowBuf, 0, (y * 64 + x0) * 4, (y * 64 + x0 + 16) * 4);

    const t0 = rowBuf.subarray(4 * 4, 5 * 4);
    const t1 = rowBuf.subarray(5 * 4, 6 * 4);
    const t2 = rowBuf.subarray(6 * 4, 7 * 4);

    const b0 = rowBuf.subarray(7 * 4, 8 * 4);
    const b1 = rowBuf.subarray(8 * 4, 9 * 4);
    const b2 = rowBuf.subarray(9 * 4, 10 * 4);

    // Top at x0+4..7 (t0, t1, t1, t2)
    t0.copy(rgba, (y * 64 + x0 + 4) * 4);
    t1.copy(rgba, (y * 64 + x0 + 5) * 4);
    t1.copy(rgba, (y * 64 + x0 + 6) * 4);
    t2.copy(rgba, (y * 64 + x0 + 7) * 4);

    // Bottom at x0+8..11 (b0, b1, b1, b2)
    b0.copy(rgba, (y * 64 + x0 + 8) * 4);
    b1.copy(rgba, (y * 64 + x0 + 9) * 4);
    b1.copy(rgba, (y * 64 + x0 + 10) * 4);
    b2.copy(rgba, (y * 64 + x0 + 11) * 4);

    // Clear x0+12..15 to transparent
    for (let x = x0 + 12; x < x0 + 16; x++) {
      const idx = (y * 64 + x) * 4;
      rgba[idx] = 0;
      rgba[idx + 1] = 0;
      rgba[idx + 2] = 0;
      rgba[idx + 3] = 0;
    }
  }

  // B. Side faces (rows y0+4..y0+15)
  for (let y = y0 + 4; y < y0 + 16; y++) {
    const rowBuf = Buffer.alloc(16 * 4);
    rgba.copy(rowBuf, 0, (y * 64 + x0) * 4, (y * 64 + x0 + 16) * 4);

    const f0 = rowBuf.subarray(4 * 4, 5 * 4);
    const f1 = rowBuf.subarray(5 * 4, 6 * 4);
    const f2 = rowBuf.subarray(6 * 4, 7 * 4);

    const l0 = rowBuf.subarray(7 * 4, 8 * 4);
    const l1 = rowBuf.subarray(8 * 4, 9 * 4);
    const l2 = rowBuf.subarray(9 * 4, 10 * 4);
    const l3 = rowBuf.subarray(10 * 4, 11 * 4);

    const b0 = rowBuf.subarray(11 * 4, 12 * 4);
    const b1 = rowBuf.subarray(12 * 4, 13 * 4);
    const b2 = rowBuf.subarray(13 * 4, 14 * 4);

    // Right: x0+0..3 stays untouched

    // Front: x0+4..7 (f0, f1, f1, f2)
    f0.copy(rgba, (y * 64 + x0 + 4) * 4);
    f1.copy(rgba, (y * 64 + x0 + 5) * 4);
    f1.copy(rgba, (y * 64 + x0 + 6) * 4);
    f2.copy(rgba, (y * 64 + x0 + 7) * 4);

    // Left: x0+8..11 (shifted right by 1px: l0, l1, l2, l3)
    l0.copy(rgba, (y * 64 + x0 + 8) * 4);
    l1.copy(rgba, (y * 64 + x0 + 9) * 4);
    l2.copy(rgba, (y * 64 + x0 + 10) * 4);
    l3.copy(rgba, (y * 64 + x0 + 11) * 4);

    // Back: x0+12..15 (b0, b1, b1, b2)
    b0.copy(rgba, (y * 64 + x0 + 12) * 4);
    b1.copy(rgba, (y * 64 + x0 + 13) * 4);
    b1.copy(rgba, (y * 64 + x0 + 14) * 4);
    b2.copy(rgba, (y * 64 + x0 + 15) * 4);
  }
}

    // Normalize slim to 4px classic if slim
    if (isSlim) {
      normalizeSlimBox(rgba, 40, 16); // Right Arm Base
      normalizeSlimBox(rgba, 40, 32); // Right Sleeve Overlay
      normalizeSlimBox(rgba, 32, 48); // Left Arm Base
      normalizeSlimBox(rgba, 48, 48); // Left Sleeve Overlay
    }

    // 3. Base Skin Hex & Skin Mask
    // Sample lower face (x: 8..15, y: 11..15)
    const colorCounts = new Map();
    for (let y = 11; y <= 15; y++) {
      for (let x = 8; x <= 15; x++) {
        const idx = (y * 64 + x) * 4;
        const a = rgba[idx + 3];
        if (a > 128) {
          const hex = toHex(rgba[idx], rgba[idx + 1], rgba[idx + 2], 255);
          colorCounts.set(hex, (colorCounts.get(hex) || 0) + 1);
        }
      }
    }

    let baseSkinHex = metaConfig.baseSkinHex ? metaConfig.baseSkinHex + 'ff' : null;
    if (!baseSkinHex) {
      let maxCount = -1;
      for (const [hex, count] of colorCounts.entries()) {
        if (count > maxCount) {
          maxCount = count;
          baseSkinHex = hex;
        }
      }
    }
    if (!baseSkinHex) baseSkinHex = '#ffdbacff';

    const baseR = parseInt(baseSkinHex.slice(1, 3), 16);
    const baseG = parseInt(baseSkinHex.slice(3, 5), 16);
    const baseB = parseInt(baseSkinHex.slice(5, 7), 16);

    // Build 4096-bit skin mask
    const skinMaskBuf = Buffer.alloc(512, 0); // 4096 bits
    let totalR = 0,
      totalG = 0,
      totalB = 0,
      totalWeight = 0;
    let totalSat = 0;

    const allColorCounts = new Map();

    for (let i = 0; i < 4096; i++) {
      const px = i * 4;
      const r = rgba[px];
      const g = rgba[px + 1];
      const b = rgba[px + 2];
      const a = rgba[px + 3];

      if (a > 128) {
        const hex = toHex(r, g, b, 255);
        allColorCounts.set(hex, (allColorCounts.get(hex) || 0) + 1);

        // Stats
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        totalR += r;
        totalG += g;
        totalB += b;
        totalWeight++;

        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
        totalSat += sat;

        // Color distance to base skin
        const dist = Math.sqrt((r - baseR) ** 2 + (g - baseG) ** 2 + (b - baseB) ** 2);
        if (dist < 48) {
          const byteIdx = Math.floor(i / 8);
          const bitIdx = i % 8;
          skinMaskBuf[byteIdx] |= 1 << bitIdx;
        }
      }
    }

    // Top 3 Dominant colors
    const sortedColors = Array.from(allColorCounts.entries()).sort(
      (a, b) => b[1] - a[1],
    );
    const dominantColors = [
      sortedColors[0] ? sortedColors[0][0].slice(0, 7) : '#000000',
      sortedColors[1] ? sortedColors[1][0].slice(0, 7) : '#666666',
      sortedColors[2] ? sortedColors[2][0].slice(0, 7) : '#cccccc',
    ];

    // Luminance & Saturation Band
    const avgLum = totalWeight > 0 ? (0.299 * totalR + 0.587 * totalG + 0.114 * totalB) / totalWeight : 128;
    const avgSat = totalWeight > 0 ? totalSat / totalWeight : 0.5;

    const luminanceBand =
      avgLum < 85 ? 'dark' : avgLum > 170 ? 'light' : 'mid';
    const saturationBand =
      avgSat < 0.35 ? 'muted' : avgSat > 0.7 ? 'neon' : 'vivid';

    // 4. Palette & Indices
    const paletteMap = new Map();
    paletteMap.set('#00000000', 0); // index 0 always transparent
    const palette = ['#00000000'];

    for (let i = 0; i < 4096; i++) {
      const px = i * 4;
      const r = rgba[px];
      const g = rgba[px + 1];
      const b = rgba[px + 2];
      const a = rgba[px + 3];

      let hex;
      if (a === 0) {
        hex = '#00000000';
      } else {
        hex = toHex(r, g, b, a);
      }

      let palIdx = paletteMap.get(hex);
      if (palIdx === undefined) {
        palIdx = palette.length;
        palette.push(hex);
        paletteMap.set(hex, palIdx);
      }
    }

    const indexBytesPerPixel = palette.length > 256 ? 2 : 1;
    const indices = Buffer.alloc(4096 * indexBytesPerPixel);
    for (let i = 0; i < 4096; i++) {
      const px = i * 4;
      const r = rgba[px];
      const g = rgba[px + 1];
      const b = rgba[px + 2];
      const a = rgba[px + 3];

      const hex = a === 0 ? '#00000000' : toHex(r, g, b, a);
      const palIdx = paletteMap.get(hex);
      if (indexBytesPerPixel === 1) {
        indices[i] = palIdx;
      } else {
        indices.writeUInt16LE(palIdx, i * 2);
      }
    }

    // 5. SHA256 of normalized RGBA
    const sha256 = crypto.createHash('sha256').update(rgba).digest('hex');
    const id = sha256.slice(0, 16);

    packedAssets.push({
      id,
      slug,
      label: metaConfig.label,
      catalogVersion: 1,
      license: 'original-solavatar',
      author: 'Solavatar Team',
      sourceFile: filename,
      sha256,
      originalArmModel,
      normalizedArmModel: 'classic',
      slotsAvailable: [
        'head',
        'torso',
        'arms',
        'legs',
        'hat',
        'jacket',
        'sleeves',
        'pants',
      ],
      hasSkinMask: true,
      baseSkinHex: baseSkinHex.slice(0, 7),
      elements: metaConfig.elements,
      classes: metaConfig.classes,
      tags: metaConfig.tags,
      dominantColors,
      luminanceBand,
      saturationBand,
      minStage: metaConfig.minStage,
      rarityTier: metaConfig.rarity,
      palette,
      indexBytesPerPixel,
      indicesBase64: indices.toString('base64'),
      skinMaskBase64: skinMaskBuf.toString('base64'),
    });

    console.log(`  ✓ Ingested ${slug} (id: ${id}, colors: ${palette.length}, model: ${originalArmModel})`);
  }

  // Sort assets deterministically by slug
  packedAssets.sort((a, b) => a.slug.localeCompare(b.slug));

  const manifestStr = JSON.stringify(packedAssets);
  const manifestSha256 = crypto
    .createHash('sha256')
    .update(manifestStr)
    .digest('hex');

  const bundle = {
    catalogVersion: 1,
    releasedAt: '2026-11-28T00:00:00.000Z', // fixed anchor for byte idempotency
    manifestSha256,
    assets: packedAssets,
  };

  // Write manifest.json
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(bundle, null, 2) + '\n');
  console.log(`Wrote manifest to ${MANIFEST_PATH}`);

  // Write src/lib/skin/catalog/v1.generated.ts
  const tsContent = `/**
 * AUTO-GENERATED FILE — DO NOT EDIT DIRECTLY.
 * Generated deterministically by scripts/ingest-skins.mjs
 */

import type { SkinCatalogBundle } from './types';

export const V1_CATALOG: SkinCatalogBundle = ${JSON.stringify(bundle, null, 2)} as const;
`;

  fs.mkdirSync(path.dirname(GENERATED_TS_PATH), { recursive: true });
  fs.writeFileSync(GENERATED_TS_PATH, tsContent);
  console.log(`Wrote TS catalog to ${GENERATED_TS_PATH}`);
  console.log('Ingest completed successfully.');
}

if (process.argv[1] && process.argv[1].endsWith('ingest-skins.mjs')) {
  runIngest();
}
