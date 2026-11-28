/**
 * scripts/generate-starter-skins.mjs
 * Deterministically generates 12 100% original 64x64 Minecraft skins for Solavatar v2.
 * Zero external network access, zero external assets.
 */

import fs from 'node:fs';
import path from 'node:path';
import { deflateSync } from 'node:zlib';

const DATA_DIR = path.resolve('data/skins/v1');

// Minimal PNG encoder for pure node script
const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf, start, len) {
  let c = 0xffffffff;
  const end = start + len;
  for (let i = start; i < end; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(12 + len);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  const crc = crc32(chunk, 4, 4 + len);
  chunk.writeUInt32BE(crc, 8 + len);
  return chunk;
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rowSize = width * 4;
  const scanlines = Buffer.alloc(height * (1 + rowSize));
  for (let y = 0; y < height; y++) {
    const sOffset = y * (1 + rowSize);
    scanlines[sOffset] = 0; // Filter: None
    rgba.copy(scanlines, sOffset + 1, y * rowSize, (y + 1) * rowSize);
  }

  const idat = deflateSync(scanlines);
  const chunks = [
    PNG_SIG,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ];
  return Buffer.concat(chunks);
}

// Color utilities
function parseHex(hex) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = h.length >= 8 ? parseInt(h.slice(6, 8), 16) : 255;
  return { r, g, b, a };
}

function shade(c, factor, hueShift = 0) {
  let r = Math.min(255, Math.max(0, Math.round(c.r * factor + hueShift * 8)));
  let g = Math.min(255, Math.max(0, Math.round(c.g * factor + hueShift * 4)));
  let b = Math.min(255, Math.max(0, Math.round(c.b * factor - hueShift * 10)));
  return { r, g, b, a: c.a };
}

class Canvas64 {
  constructor() {
    this.buf = Buffer.alloc(64 * 64 * 4, 0);
  }

  set(x, y, color) {
    if (x < 0 || x >= 64 || y < 0 || y >= 64) return;
    const idx = (y * 64 + x) * 4;
    this.buf[idx] = color.r;
    this.buf[idx + 1] = color.g;
    this.buf[idx + 2] = color.b;
    this.buf[idx + 3] = color.a !== undefined ? color.a : 255;
  }

  get(x, y) {
    if (x < 0 || x >= 64 || y < 0 || y >= 64) return { r: 0, g: 0, b: 0, a: 0 };
    const idx = (y * 64 + x) * 4;
    return {
      r: this.buf[idx],
      g: this.buf[idx + 1],
      b: this.buf[idx + 2],
      a: this.buf[idx + 3],
    };
  }

  fill(rx, ry, w, h, color) {
    for (let y = ry; y < ry + h; y++) {
      for (let x = rx; x < rx + w; x++) {
        this.set(x, y, color);
      }
    }
  }

  // Draw 6 faces of a standard box
  drawBox(x, y, w, h, d, faceColors) {
    // top: (x + d, y, w, d)
    if (faceColors.top) this.fill(x + d, y, w, d, faceColors.top);
    // bottom: (x + d + w, y, w, d)
    if (faceColors.bottom) this.fill(x + d + w, y, w, d, faceColors.bottom);
    // right: (x, y + d, d, h)
    if (faceColors.right) this.fill(x, y + d, d, h, faceColors.right);
    // front: (x + d, y + d, w, h)
    if (faceColors.front) this.fill(x + d, y + d, w, h, faceColors.front);
    // left: (x + d + w, y + d, d, h)
    if (faceColors.left) this.fill(x + d + w, y + d, d, h, faceColors.left);
    // back: (x + d + w + d, y + d, w, h)
    if (faceColors.back) this.fill(x + d + w + d, y + d, w, h, faceColors.back);
  }
}

// 12 Starter Skin Definitions
const STARTER_SPECS = [
  {
    slug: 'cyber-blade',
    label: 'Cyber Blade',
    element: 'Cyber',
    className: 'Warrior',
    armModel: 'classic',
    palette: {
      primary: '#1e293b',
      secondary: '#06b6d4',
      accent: '#22c55e',
      hair: '#090d16',
      skin: '#f1c27d',
      eye: '#06b6d4',
      dark: '#0f172a',
    },
    tags: ['cyber', 'neon', 'katana', 'armor', 'blade'],
    rarity: 'rare',
    minStage: 0,
  },
  {
    slug: 'neon-netrunner',
    label: 'Neon Netrunner',
    element: 'Cyber',
    className: 'Hacker',
    armModel: 'slim', // Alex 3px arm
    palette: {
      primary: '#0f172a',
      secondary: '#00ffcc',
      accent: '#ff007f',
      hair: '#ff007f',
      skin: '#ffdbac',
      eye: '#00ffcc',
      dark: '#020617',
    },
    tags: ['hacker', 'neon', 'netrunner', 'visor', 'slim'],
    rarity: 'epic',
    minStage: 0,
  },
  {
    slug: 'void-archmage',
    label: 'Void Archmage',
    element: 'Void',
    className: 'Mage',
    armModel: 'classic',
    palette: {
      primary: '#1e1b4b',
      secondary: '#8b5cf6',
      accent: '#ec4899',
      hair: '#312e81',
      skin: '#e0ac69',
      eye: '#ec4899',
      dark: '#0f0e26',
    },
    tags: ['void', 'mage', 'robes', 'dark', 'arcane'],
    rarity: 'rare',
    minStage: 0,
  },
  {
    slug: 'shadow-stalker',
    label: 'Shadow Stalker',
    element: 'Void',
    className: 'Ranger',
    armModel: 'classic',
    palette: {
      primary: '#18181b',
      secondary: '#6366f1',
      accent: '#a855f7',
      hair: '#27272a',
      skin: '#c68642',
      eye: '#a855f7',
      dark: '#09090b',
    },
    tags: ['void', 'ranger', 'cloak', 'stealth', 'hood'],
    rarity: 'rare',
    minStage: 0,
  },
  {
    slug: 'inferno-vanguard',
    label: 'Inferno Vanguard',
    element: 'Inferno',
    className: 'Warrior',
    armModel: 'classic',
    palette: {
      primary: '#450a0a',
      secondary: '#ea580c',
      accent: '#eab308',
      hair: '#7f1d1d',
      skin: '#f1c27d',
      eye: '#eab308',
      dark: '#2d0606',
    },
    tags: ['inferno', 'warrior', 'molten', 'heavy-armor'],
    rarity: 'rare',
    minStage: 0,
  },
  {
    slug: 'solar-pyromancer',
    label: 'Solar Pyromancer',
    element: 'Inferno',
    className: 'Mage',
    armModel: 'slim', // Alex 3px arm
    palette: {
      primary: '#7c2d12',
      secondary: '#f97316',
      accent: '#facc15',
      hair: '#ea580c',
      skin: '#ffdbac',
      eye: '#facc15',
      dark: '#431407',
    },
    tags: ['inferno', 'mage', 'solar', 'flame', 'slim'],
    rarity: 'epic',
    minStage: 0,
  },
  {
    slug: 'solana-paladin',
    label: 'Solana Paladin',
    element: 'Solana',
    className: 'Warrior',
    armModel: 'classic',
    palette: {
      primary: '#064e3b',
      secondary: '#14f195',
      accent: '#9945ff',
      hair: '#14532d',
      skin: '#f1c27d',
      eye: '#14f195',
      dark: '#022c22',
    },
    tags: ['solana', 'paladin', 'crypto', 'emerald', 'plate'],
    rarity: 'legend',
    minStage: 0,
  },
  {
    slug: 'emerald-strider',
    label: 'Emerald Strider',
    element: 'Solana',
    className: 'Ranger',
    armModel: 'classic',
    palette: {
      primary: '#022c22',
      secondary: '#10b981',
      accent: '#34d399',
      hair: '#064e3b',
      skin: '#ffdbac',
      eye: '#34d399',
      dark: '#011c16',
    },
    tags: ['solana', 'ranger', 'strider', 'forest', 'agile'],
    rarity: 'rare',
    minStage: 0,
  },
  {
    slug: 'glitch-phantom',
    label: 'Glitch Phantom',
    element: 'Glitch',
    className: 'Hacker',
    armModel: 'classic',
    palette: {
      primary: '#111111',
      secondary: '#f43f5e',
      accent: '#ffffff',
      hair: '#e2e8f0',
      skin: '#cbd5e1',
      eye: '#f43f5e',
      dark: '#050505',
    },
    tags: ['glitch', 'hacker', 'phantom', 'corrupted', 'cyber'],
    rarity: 'epic',
    minStage: 0,
  },
  {
    slug: 'overclock-mech',
    label: 'Overclock Mech',
    element: 'Glitch',
    className: 'Cyborg',
    armModel: 'classic',
    palette: {
      primary: '#27272a',
      secondary: '#e11d48',
      accent: '#38bdf8',
      hair: '#18181b',
      skin: '#cbd5e1',
      eye: '#38bdf8',
      dark: '#09090b',
    },
    tags: ['glitch', 'cyborg', 'mech', 'overclock', 'robot'],
    rarity: 'epic',
    minStage: 0,
  },
  {
    slug: 'chrome-sentinel',
    label: 'Chrome Sentinel',
    element: 'Cyber',
    className: 'Cyborg',
    armModel: 'classic',
    palette: {
      primary: '#334155',
      secondary: '#94a3b8',
      accent: '#38bdf8',
      hair: '#1e293b',
      skin: '#94a3b8',
      eye: '#38bdf8',
      dark: '#0f172a',
    },
    tags: ['cyber', 'cyborg', 'chrome', 'android', 'sentinel'],
    rarity: 'rare',
    minStage: 0,
  },
  {
    slug: 'seraph-guardian',
    label: 'Seraph Guardian',
    element: 'Angel',
    className: 'Warrior',
    armModel: 'classic',
    palette: {
      primary: '#ffffff',
      secondary: '#fbbf24',
      accent: '#fef08a',
      hair: '#fef3c7',
      skin: '#ffdbac',
      eye: '#fbbf24',
      dark: '#e2e8f0',
    },
    tags: ['angel', 'divine', 'seraph', 'gold', 'ancient', 'halo'],
    rarity: 'legend',
    minStage: 6,
  },
];

function generateSkinPixels(spec) {
  const canvas = new Canvas64();
  const { palette, armModel, className, slug } = spec;

  const colPrimary = parseHex(palette.primary);
  const colSecondary = parseHex(palette.secondary);
  const colAccent = parseHex(palette.accent);
  const colHair = parseHex(palette.hair);
  const colSkin = parseHex(palette.skin);
  const colEye = parseHex(palette.eye);
  const colDark = parseHex(palette.dark);

  const isSlim = armModel === 'slim';
  const armW = isSlim ? 3 : 4;

  // ----------------------------------------------------
  // 1. HEAD BASE (0, 0, w=8, h=8, d=8)
  // ----------------------------------------------------
  canvas.drawBox(0, 0, 8, 8, 8, {
    top: shade(colHair, 1.15, 1),
    bottom: shade(colSkin, 0.85, -1),
    right: shade(colHair, 0.95),
    left: shade(colHair, 1.05),
    back: shade(colHair, 0.9),
    front: colSkin,
  });

  // Face front shading & tone gradient
  for (let y = 8; y < 16; y++) {
    for (let x = 8; x < 16; x++) {
      const yFrac = (y - 8) / 8;
      canvas.set(x, y, shade(colSkin, 1.02 - yFrac * 0.1));
    }
  }

  // Class-specific Hair Fringe & Features
  if (className === 'Warrior') {
    // Spiky warrior fringe
    for (let x = 8; x < 16; x++) {
      canvas.set(x, 8, colHair);
      if (x % 2 === 0) canvas.set(x, 9, shade(colHair, 0.9));
    }
    // Battle scar on cheek (x=14, y=14)
    canvas.set(14, 14, shade(colSkin, 0.7, -1));
  } else if (className === 'Hacker') {
    // Cyberpunk swept-bangs covering right side of forehead down to eye
    for (let x = 8; x < 16; x++) {
      canvas.set(x, 8, colHair);
      if (x <= 11) canvas.set(x, 9, colHair);
      if (x <= 10) canvas.set(x, 10, colHair);
    }
  } else if (className === 'Mage') {
    // Mystic straight bangs + center gem marking
    for (let x = 8; x < 16; x++) {
      canvas.set(x, 8, colHair);
      if (x === 8 || x === 15 || x === 11 || x === 12) canvas.set(x, 9, colHair);
    }
    // Arcane forehead mark
    canvas.set(11, 9, colAccent);
    canvas.set(12, 9, colSecondary);
  } else if (className === 'Ranger') {
    // Windblown fringe
    for (let x = 8; x < 16; x++) {
      canvas.set(x, 8, colHair);
      if ((x + 1) % 3 === 0) canvas.set(x, 9, colHair);
    }
    // Bandit bandana / shadow on lower mouth
    canvas.set(11, 15, colDark);
    canvas.set(12, 15, colDark);
  } else if (className === 'Cyborg') {
    // Half cybernetic face (metal plate on left side: x=8..10)
    for (let y = 9; y < 15; y++) {
      for (let x = 8; x <= 10; x++) {
        canvas.set(x, y, shade(colDark, 1.4));
      }
    }
    canvas.set(8, 8, colHair);
    canvas.set(9, 8, colHair);
  }

  // Sideburns
  canvas.set(8, 10, colHair);
  canvas.set(15, 10, colHair);

  // Eyes & Highlights
  if (className === 'Cyborg') {
    // Robotic optic lens on left (9, 12), human eye on right (13, 12)
    canvas.set(9, 12, colAccent);
    canvas.set(10, 12, colAccent);
    canvas.set(9, 13, parseHex('#ffffff'));
    canvas.set(10, 13, colSecondary);

    canvas.set(13, 12, colEye);
    canvas.set(14, 12, colEye);
    canvas.set(13, 13, parseHex('#ffffff'));
    canvas.set(14, 13, shade(colEye, 0.8));
  } else {
    // Left eye (9, 12)
    canvas.set(9, 12, colEye);
    canvas.set(10, 12, colEye);
    canvas.set(9, 13, parseHex('#ffffff'));
    canvas.set(10, 13, shade(colEye, 0.8));
    // Right eye (13, 12)
    canvas.set(13, 12, colEye);
    canvas.set(14, 12, colEye);
    canvas.set(13, 13, parseHex('#ffffff'));
    canvas.set(14, 13, shade(colEye, 0.8));
  }

  // Mouth
  canvas.set(11, 14, shade(colSkin, 0.75, -1));
  canvas.set(12, 14, shade(colSkin, 0.75, -1));

  // ----------------------------------------------------
  // 2. TORSO BASE (16, 16, w=8, h=12, d=4)
  // ----------------------------------------------------
  canvas.drawBox(16, 16, 8, 12, 4, {
    top: shade(colPrimary, 1.1),
    bottom: shade(colDark, 0.8),
    right: shade(colPrimary, 0.9),
    left: shade(colPrimary, 1.05),
    back: shade(colPrimary, 0.95),
    front: colPrimary,
  });

  // Torso Front Details (20, 20, 8, 12)
  for (let y = 20; y < 32; y++) {
    for (let x = 20; x < 28; x++) {
      const row = y - 20;
      let c = colPrimary;
      if (row === 0) {
        c = shade(colSkin, 0.8, -1); // Under-chin AO
      } else if (row === 1 && (x === 23 || x === 24)) {
        c = colSkin; // Neck
      } else if (className === 'Warrior') {
        // Heavy plated chestplate with central crest
        if (row >= 2 && row <= 7) {
          if (x === 23 || x === 24) c = colSecondary;
          else if (row === 4) c = colAccent;
          else c = shade(colPrimary, 1.08);
        }
      } else if (className === 'Hacker') {
        // Tech jacket with neon data cable traces
        if ((x === 22 || x === 25) && row >= 2 && row <= 7) c = colSecondary;
        else if (x === 23 && row === 5) c = colAccent;
        else c = shade(colPrimary, 0.98);
      } else if (className === 'Mage') {
        // Robe with ornate vertical stoles and throat talisman
        if ((x === 22 || x === 25) && row >= 2 && row <= 8) c = colSecondary;
        else if ((x === 23 || x === 24) && row === 2) c = colAccent;
        else c = colPrimary;
      } else if (className === 'Ranger') {
        // Cross-chest quiver harness straps
        if ((x - 20 === row || x - 20 === 7 - row) && row >= 2 && row <= 7) c = colDark;
        else if (row === 4 && (x === 23 || x === 24)) c = colSecondary;
      } else if (className === 'Cyborg') {
        // Glowing chest reactor core
        if (row >= 4 && row <= 6 && (x === 23 || x === 24)) c = colAccent;
        else if (row >= 3 && row <= 7 && (x === 22 || x === 25)) c = colSecondary;
      }

      // Belt (rows 9..10)
      if (row >= 9 && row <= 10) {
        c = colDark;
        if ((x === 23 || x === 24) && row === 9) c = colSecondary; // Buckle
      }
      canvas.set(x, y, c);
    }
  }

  // Torso Back Details (32, 20, 8, 12)
  for (let y = 20; y < 32; y++) {
    for (let x = 32; x < 40; x++) {
      let c = shade(colPrimary, 0.95);
      const row = y - 20;
      if (className === 'Warrior') {
        // Scabbard sheath running diagonally across back
        if ((x - 32 === row - 1 || x - 32 === row) && row >= 2 && row <= 8) c = colDark;
        if (row === 2 && (x === 33 || x === 34)) c = colSecondary; // Hilt
      } else if (className === 'Hacker') {
        // Cyberdeck battery module
        if (row >= 3 && row <= 7 && x >= 34 && x <= 37) {
          c = (row === 4 || row === 6) ? colSecondary : colDark;
        }
      } else if (className === 'Mage') {
        // Arcane sigil star on back
        if (row === 5 && x >= 34 && x <= 37) c = colAccent;
        if (row >= 3 && row <= 7 && (x === 35 || x === 36)) c = colSecondary;
      } else if (className === 'Ranger') {
        // Quiver with arrows
        if (row >= 2 && row <= 8 && (x === 35 || x === 36)) c = colDark;
        if (row === 2 && (x === 35 || x === 36)) c = colAccent; // Arrow fletchings
      } else if (className === 'Cyborg') {
        // Exposed spinal heat-pipe conduit
        if (row >= 2 && row <= 8 && (x === 35 || x === 36)) c = colAccent;
      }
      if (slug === 'seraph-guardian') {
        // Wing plumage crest
        if (row >= 3 && row <= 7 && (x === 34 || x === 37)) c = colSecondary;
      }
      if (row >= 9 && row <= 10) c = colDark; // Belt back
      canvas.set(x, y, c);
    }
  }

  // ----------------------------------------------------
  // 3. RIGHT ARM BASE (40, 16, w=armW, h=12, d=4)
  // ----------------------------------------------------
  canvas.drawBox(40, 16, armW, 12, 4, {
    top: shade(colPrimary, 1.1),
    bottom: colSkin,
    right: shade(colPrimary, 0.9),
    front: colPrimary,
    left: shade(colPrimary, 1.0),
    back: shade(colPrimary, 0.95),
  });

  // Right arm front details (44, 20, armW, 12)
  for (let y = 20; y < 32; y++) {
    for (let x = 44; x < 44 + armW; x++) {
      const row = y - 20;
      if (row >= 8) {
        canvas.set(x, y, row >= 10 ? colSkin : colSecondary); // Hand / glove
      } else if (row >= 3 && row <= 4 && x === 44) {
        canvas.set(x, y, colAccent); // Stripe
      }
    }
  }

  // ----------------------------------------------------
  // 4. LEFT ARM BASE (32, 48, w=armW, h=12, d=4)
  // ----------------------------------------------------
  // For Cyborg, make Left Arm full chrome / cybernetic!
  const leftArmBaseCol = className === 'Cyborg' ? shade(colDark, 1.8) : colPrimary;
  canvas.drawBox(32, 48, armW, 12, 4, {
    top: shade(leftArmBaseCol, 1.1),
    bottom: className === 'Cyborg' ? colDark : colSkin,
    right: shade(leftArmBaseCol, 1.0),
    front: leftArmBaseCol,
    left: shade(leftArmBaseCol, 0.9),
    back: shade(leftArmBaseCol, 0.95),
  });

  // Left arm front details (36, 52, armW, 12)
  for (let y = 52; y < 64; y++) {
    for (let x = 36; x < 36 + armW; x++) {
      const row = y - 52;
      if (className === 'Cyborg') {
        if (row === 3 || row === 6) canvas.set(x, y, colAccent); // Cyber circuits
      } else if (row >= 8) {
        canvas.set(x, y, row >= 10 ? colSkin : colSecondary);
      } else if (row >= 3 && row <= 4 && x === 36 + armW - 1) {
        canvas.set(x, y, colAccent);
      }
    }
  }

  // ----------------------------------------------------
  // 5. RIGHT LEG BASE (0, 16, w=4, h=12, d=4)
  // ----------------------------------------------------
  canvas.drawBox(0, 16, 4, 12, 4, {
    top: colDark,
    bottom: shade(colDark, 0.7),
    right: shade(colDark, 0.9),
    front: colDark,
    left: shade(colDark, 1.05),
    back: shade(colDark, 0.95),
  });
  // Right leg boots & knee guard
  for (let y = 28; y < 32; y++) {
    for (let x = 4; x < 8; x++) {
      canvas.set(x, y, shade(colPrimary, 0.85));
    }
  }

  // ----------------------------------------------------
  // 6. LEFT LEG BASE (16, 48, w=4, h=12, d=4)
  // ----------------------------------------------------
  canvas.drawBox(16, 48, 4, 12, 4, {
    top: colDark,
    bottom: shade(colDark, 0.7),
    right: shade(colDark, 1.05),
    front: colDark,
    left: shade(colDark, 0.9),
    back: shade(colDark, 0.95),
  });
  // Left leg boots
  for (let y = 60; y < 64; y++) {
    for (let x = 20; x < 24; x++) {
      canvas.set(x, y, shade(colPrimary, 0.85));
    }
  }

  // ----------------------------------------------------
  // 7. ALL 6 OVERLAYS (Translucent / Volumetric Gear)
  // ----------------------------------------------------

  // A. Hat Overlay (32, 0, w=8, h=8, d=8)
  // Top strands (40, 0, 8, 8)
  for (let y = 0; y < 8; y++) {
    for (let x = 40; x < 48; x++) {
      if ((x + y) % 3 === 0) canvas.set(x, y, shade(colHair, 1.25, 1));
    }
  }

  // Front Headgear / Visor / Hood / Crown (40, 8, 8, 8)
  if (className === 'Warrior') {
    // Battle Horns / Crest on helmet top/sides
    canvas.set(40, 8, colSecondary);
    canvas.set(40, 9, colSecondary);
    canvas.set(47, 8, colSecondary);
    canvas.set(47, 9, colSecondary);
    // Brow guard
    for (let x = 41; x <= 46; x++) canvas.set(x, 9, colSecondary);
  } else if (className === 'Hacker') {
    // Cyberpunk neon visor band across eyes
    for (let x = 40; x < 48; x++) {
      canvas.set(x, 10, colSecondary);
      if (x === 42 || x === 45) canvas.set(x, 10, colAccent);
      if (x === 41 || x === 46) canvas.set(x, 11, colSecondary);
    }
  } else if (className === 'Mage') {
    // Arcane circlet with glowing jewel
    for (let x = 40; x < 48; x++) canvas.set(x, 8, colSecondary);
    canvas.set(43, 8, colAccent);
    canvas.set(44, 8, colAccent);
    canvas.set(43, 9, colAccent);
    canvas.set(44, 9, colAccent);
  } else if (className === 'Ranger') {
    // Deep cloth cowl / hood framing face
    for (let x = 40; x < 48; x++) {
      canvas.set(x, 8, colPrimary);
      if (x === 40 || x === 47) {
        canvas.set(x, 9, colPrimary);
        canvas.set(x, 10, colPrimary);
        canvas.set(x, 11, colPrimary);
      }
    }
  } else if (className === 'Cyborg') {
    // Targeting HUD optic on right brow
    for (let x = 44; x <= 47; x++) {
      canvas.set(x, 9, colSecondary);
      if (x === 45 || x === 46) canvas.set(x, 10, colAccent);
    }
  }
  if (slug === 'seraph-guardian') {
    // Radiant golden halo / crown
    for (let x = 41; x <= 46; x++) {
      canvas.set(x, 8, colSecondary);
      if (x === 43 || x === 44) canvas.set(x, 7, colAccent);
    }
  }

  // B. Jacket Overlay (16, 32, w=8, h=12, d=4)
  // Front lapels / coat edges (20, 36, 8, 12)
  for (let y = 36; y < 48; y++) {
    for (let x = 20; x < 28; x++) {
      const row = y - 36;
      if (row <= 3 && (x === 20 || x === 27)) {
        canvas.set(x, y, colSecondary); // High collar
      } else if (row >= 8) {
        // Jacket / armor hem
        if (x === 20 || x === 27 || row === 11) {
          canvas.set(x, y, shade(colPrimary, 1.2));
        }
      }
    }
  }

  // C. Right Sleeve Overlay (40, 32, w=armW, h=12, d=4)
  // Front face is at (44, 36, armW, 12)
  for (let y = 36; y < 48; y++) {
    for (let x = 44; x < 44 + armW; x++) {
      const row = y - 36;
      if (row <= 2) {
        canvas.set(x, y, colSecondary); // Shoulder armor pad
      } else if (row >= 8 && row <= 10) {
        canvas.set(x, y, colAccent); // Gauntlet bracer
      }
    }
  }

  // D. Left Sleeve Overlay (48, 48, w=armW, h=12, d=4)
  // Front face is at (52, 52, armW, 12)
  for (let y = 52; y < 64; y++) {
    for (let x = 52; x < 52 + armW; x++) {
      const row = y - 52;
      if (row <= 2) {
        canvas.set(x, y, colSecondary); // Shoulder armor pad
      } else if (row >= 8 && row <= 10) {
        canvas.set(x, y, colAccent); // Gauntlet bracer
      }
    }
  }

  // E. Right Pants Overlay (0, 32, w=4, h=12, d=4)
  // Front face is at (4, 36, 4, 12)
  for (let y = 36; y < 48; y++) {
    for (let x = 4; x < 8; x++) {
      const row = y - 36;
      if (row >= 4 && row <= 5) {
        canvas.set(x, y, colSecondary); // Knee armor pad
      }
    }
  }

  // F. Left Pants Overlay (0, 48, w=4, h=12, d=4)
  // Front face is at (4, 52, 4, 12)
  for (let y = 52; y < 64; y++) {
    for (let x = 4; x < 8; x++) {
      const row = y - 52;
      if (row >= 4 && row <= 5) {
        canvas.set(x, y, colSecondary); // Knee armor pad
      }
    }
  }

  return canvas.buf;
}

export function runSeed() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  console.log(`Generating 12 original starter skins into ${DATA_DIR}...`);

  for (const spec of STARTER_SPECS) {
    const rgba = generateSkinPixels(spec);
    const pngBuf = encodePng(64, 64, rgba);
    const filePath = path.join(DATA_DIR, `${spec.slug}.png`);
    fs.writeFileSync(filePath, pngBuf);
    console.log(`  ✓ ${spec.slug}.png (${spec.armModel}, ${spec.className})`);
  }

  console.log('Starter skins generation complete.');
}

if (process.argv[1] && process.argv[1].endsWith('generate-starter-skins.mjs')) {
  runSeed();
}
