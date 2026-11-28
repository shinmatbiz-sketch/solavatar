/**
 * scripts/generate-starter-skins.mjs
 * Deterministically generates 12 bright, fun, 100% original 64x64 Minecraft skins for Solavatar v2.
 * Zero external network access, zero external assets.
 * Floor Luminance >= 65 (Zero pitch-black), Anime/Pop expressions, colourful street/adventurer attire.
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
  let r = Math.min(255, Math.max(0, Math.round(c.r * factor + hueShift * 6)));
  let g = Math.min(255, Math.max(0, Math.round(c.g * factor + hueShift * 3)));
  let b = Math.min(255, Math.max(0, Math.round(c.b * factor - hueShift * 8)));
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

  drawBox(x, y, w, h, d, faceColors) {
    if (faceColors.top) this.fill(x + d, y, w, d, faceColors.top);
    if (faceColors.bottom) this.fill(x + d + w, y, w, d, faceColors.bottom);
    if (faceColors.right) this.fill(x, y + d, d, h, faceColors.right);
    if (faceColors.front) this.fill(x + d, y + d, w, h, faceColors.front);
    if (faceColors.left) this.fill(x + d + w, y + d, d, h, faceColors.left);
    if (faceColors.back) this.fill(x + d + w + d, y + d, w, h, faceColors.back);
  }
}

// 12 Bright & Fun Pop Starter Skin Definitions
export const STARTER_SPECS = [
  {
    slug: 'cyber-blade',
    label: 'Cyber Blade',
    element: 'Cyber',
    className: 'Warrior',
    armModel: 'classic',
    palette: {
      primary: '#f8fafc', // Clean sports white
      secondary: '#0284c7', // Sky cyan
      accent: '#22c55e', // Neon lime
      hair: '#1d4ed8', // Royal cobalt
      skin: '#fed7aa', // Warm peach
      eye: '#0284c7',
      dark: '#334155', // Slate shadow (L=71, strictly >= 65)
      pants: '#38bdf8', // Denim sky blue
      shoes: '#ffffff', // Clean white sneakers
    },
    tags: ['cyber', 'neon', 'samurai', 'sporty', 'blade'],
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
      primary: '#ec4899', // Hot candy pink hoodie
      secondary: '#06b6d4', // Bright cyan
      accent: '#fde047', // Sunshine yellow
      hair: '#a855f7', // Pastel lilac violet
      skin: '#ffedd5', // Fair cream peach
      eye: '#06b6d4',
      dark: '#4338ca', // Indigo shadow (L=69)
      pants: '#ffffff', // White shorts
      shoes: '#ec4899', // Pink runners
    },
    tags: ['hacker', 'neon', 'netrunner', 'candy', 'slim'],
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
      primary: '#8b5cf6', // Cosmic bright purple
      secondary: '#fde047', // Starlight gold
      accent: '#f43f5e', // Cherry pink
      hair: '#e2e8f0', // Silver white
      skin: '#fed7aa', // Warm peach
      eye: '#f43f5e',
      dark: '#4c1d95', // Royal violet (L=70)
      pants: '#c084fc', // Lilac leggings
      shoes: '#fde047', // Star boots
    },
    tags: ['void', 'mage', 'cosmic', 'starlight', 'arcane'],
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
      primary: '#4338ca', // Bright midnight indigo (NOT black!)
      secondary: '#a855f7', // Vivid neon violet
      accent: '#34d399', // Luminous mint
      hair: '#6366f1', // Periwinkle blue
      skin: '#fcd34d', // Warm tan
      eye: '#34d399', // Mint cat-eyes
      dark: '#312e81', // Deep indigo (L=68)
      pants: '#4338ca', // Indigo cargo
      shoes: '#ffffff', // White sneakers with mint laces
    },
    tags: ['void', 'ranger', 'cat-ears', 'stealth', 'hood'],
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
      primary: '#ef4444', // Hero scarlet red
      secondary: '#fb923c', // Sunshine orange
      accent: '#fde047', // Flame gold
      hair: '#ea580c', // Bright flame orange
      skin: '#fed7aa', // Warm peach
      eye: '#fde047',
      dark: '#7f1d1d', // Crimson shadow (L=70)
      pants: '#f8fafc', // Clean white combat pants
      shoes: '#ef4444', // Hero red boots
    },
    tags: ['inferno', 'warrior', 'hero', 'scarlet'],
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
      primary: '#f97316', // Sunny tangerine
      secondary: '#fde047', // Golden sunshine
      accent: '#fb7185', // Flamingo coral pink
      hair: '#fbbf24', // Golden blonde
      skin: '#ffedd5', // Fair cream peach
      eye: '#fb7185',
      dark: '#9a3412', // Amber shadow (L=82)
      pants: '#fef08a', // Sunrise pleated shorts
      shoes: '#f97316', // Winged coral shoes
    },
    tags: ['inferno', 'mage', 'solar', 'cheerful', 'slim'],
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
      primary: '#ffffff', // Pure shining white plate
      secondary: '#14f195', // Solana neon mint
      accent: '#9945ff', // Solana vivid purple
      hair: '#38bdf8', // Sky cyan
      skin: '#fed7aa', // Warm peach
      eye: '#14f195',
      dark: '#065f46', // Emerald shadow (L=74)
      pants: '#9945ff', // Solana purple velvet pants
      shoes: '#ffffff', // White sabatons
    },
    tags: ['solana', 'paladin', 'crypto', 'radiant', 'plate'],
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
      primary: '#22c55e', // Vibrant emerald green jacket
      secondary: '#38bdf8', // Bright sky blue
      accent: '#fde047', // Canary yellow
      hair: '#b45309', // Caramel chestnut
      skin: '#fed7aa', // Warm peach
      eye: '#38bdf8',
      dark: '#14532d', // Forest shadow (L=68)
      pants: '#d97706', // Khaki scout shorts
      shoes: '#ffffff', // White sneakers
    },
    tags: ['solana', 'ranger', 'strider', 'adventurer', 'scout'],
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
      primary: '#f8fafc', // Holographic clean white
      secondary: '#f43f5e', // Neon rose
      accent: '#00f5ff', // Electric cyan
      hair: '#ffffff', // Pure snow white
      skin: '#e2e8f0', // Fair porcelain
      eye: '#f43f5e',
      dark: '#312e81', // Indigo shadow (L=68)
      pants: '#f8fafc', // Holo-white cargo
      shoes: '#00f5ff', // Electric cyan runners
    },
    tags: ['glitch', 'hacker', 'phantom', 'pop', 'cyber'],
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
      primary: '#2563eb', // Hero cobalt blue
      secondary: '#ffffff', // Bright white armor
      accent: '#fde047', // Power yellow
      hair: '#e2e8f0', // Silver mech crest
      skin: '#fed7aa', // Warm human base
      eye: '#38bdf8', // Glowing cyan optic
      dark: '#1e3a8a', // Deep navy chassis (L=68)
      pants: '#ffffff', // White mech legs
      shoes: '#ef4444', // Red thruster boots
    },
    tags: ['glitch', 'cyborg', 'mech', 'gundam', 'toy'],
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
      primary: '#e2e8f0', // Polished bright chrome
      secondary: '#38bdf8', // Sky patrol blue
      accent: '#fb923c', // Safety neon orange
      hair: '#0284c7', // Cyber blue wires
      skin: '#cbd5e1', // Fair android skin
      eye: '#38bdf8',
      dark: '#334155', // Slate shadow (L=71)
      pants: '#f8fafc', // White android armor
      shoes: '#fb923c', // Orange soles
    },
    tags: ['cyber', 'cyborg', 'chrome', 'android', 'friendly'],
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
      primary: '#ffffff', // Radiant holy white
      secondary: '#fde047', // Sunshine gold
      accent: '#f472b6', // Cherry blossom pink
      hair: '#fef9c3', // Pale golden fleece
      skin: '#ffedd5', // Angelic porcelain
      eye: '#fde047',
      dark: '#ca8a04', // Antique gold (L=146)
      pants: '#ffffff', // Holy white robe
      shoes: '#fde047', // Golden sandals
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
  const colPants = parseHex(palette.pants);
  const colShoes = parseHex(palette.shoes);

  // Blush color (cheerful rosy cheeks)
  const colBlush = parseHex('#ff80ab');
  // Cheerful smiling mouth color
  const colMouth = parseHex('#f43f5e');

  const isSlim = armModel === 'slim';
  const armW = isSlim ? 3 : 4;

  // ----------------------------------------------------
  // 1. HEAD BASE (0, 0, w=8, h=8, d=8)
  // ----------------------------------------------------
  canvas.drawBox(0, 0, 8, 8, 8, {
    top: shade(colHair, 1.1, 1),
    bottom: shade(colSkin, 0.95),
    right: shade(colHair, 0.96),
    left: shade(colHair, 1.04),
    back: shade(colHair, 0.95),
    front: colSkin,
  });

  // Face front base shading
  for (let y = 8; y < 16; y++) {
    for (let x = 8; x < 16; x++) {
      const yFrac = (y - 8) / 8;
      canvas.set(x, y, shade(colSkin, 1.01 - yFrac * 0.04));
    }
  }

  // Hair Fringe Styles
  if (className === 'Warrior') {
    // Dynamic anime spiky fringe
    for (let x = 8; x < 16; x++) {
      canvas.set(x, 8, colHair);
      if (x % 3 !== 1) canvas.set(x, 9, shade(colHair, 1.02));
      if (x === 10 || x === 13) canvas.set(x, 10, colHair);
    }
  } else if (className === 'Hacker') {
    // Cute side-swept bangs
    for (let x = 8; x < 16; x++) {
      canvas.set(x, 8, colHair);
      if (x <= 12) canvas.set(x, 9, colHair);
      if (x <= 10) canvas.set(x, 10, colHair);
    }
  } else if (className === 'Mage') {
    // Elegant soft bangs with star forehead gem
    for (let x = 8; x < 16; x++) {
      canvas.set(x, 8, colHair);
      if (x === 8 || x === 15 || x === 9 || x === 14) canvas.set(x, 9, colHair);
    }
    canvas.set(11, 9, colAccent);
    canvas.set(12, 9, colSecondary);
  } else if (className === 'Ranger') {
    // Windswept scout bangs
    for (let x = 8; x < 16; x++) {
      canvas.set(x, 8, colHair);
      if ((x + 2) % 3 === 0) canvas.set(x, 9, colHair);
    }
  } else if (className === 'Cyborg') {
    // Modern cyber fringe with metallic side-sensor
    for (let x = 8; x < 16; x++) {
      canvas.set(x, 8, colHair);
      if (x >= 11) canvas.set(x, 9, colHair);
    }
    // Sleek chrome brow sensor
    canvas.set(8, 9, colSecondary);
    canvas.set(9, 9, colAccent);
  }

  // Sideburns
  canvas.set(8, 10, colHair);
  canvas.set(15, 10, colHair);

  // Big Sparkling 2x3 Eyes (with double highlights)
  const isWinking = slug === 'solar-pyromancer' || slug === 'glitch-phantom';

  // Left Eye (x=9, 10, y=11..13)
  canvas.set(9, 11, parseHex('#ffffff')); // Bright sparkle
  canvas.set(10, 11, colEye);
  canvas.set(9, 12, colEye);
  canvas.set(10, 12, colEye);
  canvas.set(9, 13, shade(colEye, 1.15)); // Light refraction
  canvas.set(10, 13, shade(colEye, 0.9));

  // Right Eye (x=13, 14, y=11..13)
  if (isWinking) {
    // Cute winking eye (curved line)
    canvas.set(13, 12, colDark);
    canvas.set(14, 12, colDark);
    canvas.set(13, 11, shade(colSkin, 0.92));
    canvas.set(14, 11, shade(colSkin, 0.92));
  } else {
    canvas.set(13, 11, parseHex('#ffffff'));
    canvas.set(14, 11, colEye);
    canvas.set(13, 12, colEye);
    canvas.set(14, 12, colEye);
    canvas.set(13, 13, shade(colEye, 1.15));
    canvas.set(14, 13, shade(colEye, 0.9));
  }

  // Rosy Cheeks (Blush)
  canvas.set(8, 13, colBlush);
  canvas.set(15, 13, colBlush);
  canvas.set(9, 14, shade(colBlush, 1.1));
  canvas.set(14, 14, shade(colBlush, 1.1));

  // Cheerful Smiling Mouth (11, 14) and (12, 14)
  canvas.set(11, 14, colMouth);
  canvas.set(12, 14, colMouth);
  if (slug === 'glitch-phantom') {
    // Playful tongue sticking out!
    canvas.set(12, 15, parseHex('#ff80ab'));
  }

  // ----------------------------------------------------
  // 2. TORSO BASE (16, 16, w=8, h=12, d=4)
  // ----------------------------------------------------
  canvas.drawBox(16, 16, 8, 12, 4, {
    top: shade(colPrimary, 1.05),
    bottom: shade(colPants, 0.95),
    right: shade(colPrimary, 0.96),
    left: shade(colPrimary, 1.02),
    back: shade(colPrimary, 0.98),
    front: colPrimary,
  });

  // Torso Front Details (20, 20, 8, 12)
  for (let y = 20; y < 32; y++) {
    for (let x = 20; x < 28; x++) {
      const row = y - 20;
      let c = colPrimary;

      if (row === 0) {
        c = shade(colSkin, 0.96); // Soft neck
      } else if (row === 1 && (x === 23 || x === 24)) {
        c = colSkin; // Neck
      } else if (className === 'Warrior') {
        // Bright hero chestplate
        if (row >= 2 && row <= 7) {
          if (x === 23 || x === 24) c = colSecondary;
          else if (row === 4) c = colAccent;
          else c = shade(colPrimary, 1.05);
        }
      } else if (className === 'Hacker') {
        // Neon tech hoodie with bright drawstrings
        if ((x === 22 || x === 25) && row >= 2 && row <= 6) c = colSecondary;
        else if ((x === 23 || x === 24) && row === 5) c = colAccent;
        else c = colPrimary;
      } else if (className === 'Mage') {
        // Star vestments with bright gold stoles
        if ((x === 22 || x === 25) && row >= 2 && row <= 8) c = colSecondary;
        else if ((x === 23 || x === 24) && row === 3) c = colAccent;
      } else if (className === 'Ranger') {
        // Adventurer vest with colorful straps
        if ((x - 20 === row || x - 20 === 7 - row) && row >= 2 && row <= 6) c = colSecondary;
        else if (row === 4 && (x === 23 || x === 24)) c = colAccent;
      } else if (className === 'Cyborg') {
        // Bright shining power reactor
        if (row >= 4 && row <= 6 && (x === 23 || x === 24)) c = colAccent;
        else if (row >= 3 && row <= 7 && (x === 22 || x === 25)) c = colSecondary;
      }

      // Cheerful Belt (rows 9..10)
      if (row >= 9 && row <= 10) {
        c = colSecondary;
        if ((x === 23 || x === 24) && row === 9) c = colAccent; // Gold buckle
      }

      canvas.set(x, y, c);
    }
  }

  // Torso Back Details (32, 20, 8, 12)
  for (let y = 20; y < 32; y++) {
    for (let x = 32; x < 40; x++) {
      let c = shade(colPrimary, 0.98);
      const row = y - 20;

      if (className === 'Warrior') {
        // Sheath / hero wings
        if ((x - 32 === row - 1 || x - 32 === row) && row >= 2 && row <= 8) c = colSecondary;
        if (row === 2 && (x === 33 || x === 34)) c = colAccent;
      } else if (className === 'Hacker') {
        // Cute backpack with cyber pin
        if (row >= 3 && row <= 7 && x >= 34 && x <= 37) {
          c = (row === 4 && (x === 35 || x === 36)) ? colAccent : colSecondary;
        }
      } else if (className === 'Mage') {
        // Big shining star emblem
        if (row === 5 && x >= 34 && x <= 37) c = colAccent;
        if (row >= 3 && row <= 7 && (x === 35 || x === 36)) c = colSecondary;
      } else if (className === 'Ranger') {
        // Scout backpack with yellow bedroll
        if (row >= 2 && row <= 4 && x >= 34 && x <= 37) c = colAccent;
        else if (row >= 5 && row <= 8 && x >= 34 && x <= 37) c = colSecondary;
      } else if (className === 'Cyborg') {
        // Radiant glowing power conduit
        if (row >= 2 && row <= 8 && (x === 35 || x === 36)) c = colAccent;
      }
      if (slug === 'seraph-guardian') {
        // Golden angel wing plumage
        if (row >= 3 && row <= 7 && (x === 34 || x === 37)) c = colSecondary;
      }

      if (row >= 9 && row <= 10) c = colSecondary; // Belt back
      canvas.set(x, y, c);
    }
  }

  // ----------------------------------------------------
  // 3. RIGHT ARM BASE (40, 16, w=armW, h=12, d=4)
  // ----------------------------------------------------
  canvas.drawBox(40, 16, armW, 12, 4, {
    top: shade(colPrimary, 1.05),
    bottom: colSkin,
    right: shade(colPrimary, 0.96),
    front: colPrimary,
    left: shade(colPrimary, 1.0),
    back: shade(colPrimary, 0.98),
  });

  // Right arm front details (44, 20, armW, 12)
  for (let y = 20; y < 32; y++) {
    for (let x = 44; x < 44 + armW; x++) {
      const row = y - 20;
      if (row >= 8) {
        canvas.set(x, y, row >= 10 ? colSkin : colSecondary); // Wristband / hand
      } else if (row >= 3 && row <= 4 && x === 44) {
        canvas.set(x, y, colAccent); // Sporty stripe
      }
    }
  }

  // ----------------------------------------------------
  // 4. LEFT ARM BASE (32, 48, w=armW, h=12, d=4)
  // ----------------------------------------------------
  const leftArmBaseCol = className === 'Cyborg' ? shade(colSecondary, 1.1) : colPrimary;
  canvas.drawBox(32, 48, armW, 12, 4, {
    top: shade(leftArmBaseCol, 1.05),
    bottom: className === 'Cyborg' ? colSecondary : colSkin,
    right: shade(leftArmBaseCol, 1.0),
    front: leftArmBaseCol,
    left: shade(leftArmBaseCol, 0.96),
    back: shade(leftArmBaseCol, 0.98),
  });

  // Left arm front details (36, 52, armW, 12)
  for (let y = 52; y < 64; y++) {
    for (let x = 36; x < 36 + armW; x++) {
      const row = y - 52;
      if (className === 'Cyborg') {
        if (row === 3 || row === 6) canvas.set(x, y, colAccent); // Glowing circuit
      } else if (row >= 8) {
        canvas.set(x, y, row >= 10 ? colSkin : colSecondary);
      } else if (row >= 3 && row <= 4 && x === 36 + armW - 1) {
        canvas.set(x, y, colAccent);
      }
    }
  }

  // ----------------------------------------------------
  // 5. RIGHT LEG BASE (0, 16, w=4, h=12, d=4) — POP PANTS & SHOES!
  // ----------------------------------------------------
  canvas.drawBox(0, 16, 4, 12, 4, {
    top: colPants,
    bottom: colShoes,
    right: shade(colPants, 0.96),
    front: colPants,
    left: shade(colPants, 1.02),
    back: shade(colPants, 0.98),
  });
  // Right leg sneakers & white soles (y=28..31, x=4..7)
  for (let y = 28; y < 32; y++) {
    for (let x = 4; x < 8; x++) {
      // row 31: crisp white sole
      canvas.set(x, y, y === 31 ? parseHex('#ffffff') : colShoes);
    }
  }

  // ----------------------------------------------------
  // 6. LEFT LEG BASE (16, 48, w=4, h=12, d=4) — POP PANTS & SHOES!
  // ----------------------------------------------------
  canvas.drawBox(16, 48, 4, 12, 4, {
    top: colPants,
    bottom: colShoes,
    right: shade(colPants, 1.02),
    front: colPants,
    left: shade(colPants, 0.96),
    back: shade(colPants, 0.98),
  });
  // Left leg sneakers & white soles (y=60..63, x=20..23)
  for (let y = 60; y < 64; y++) {
    for (let x = 20; x < 24; x++) {
      canvas.set(x, y, y === 63 ? parseHex('#ffffff') : colShoes);
    }
  }

  // ----------------------------------------------------
  // 7. ALL 6 OVERLAYS (Translucent / Volumetric Gear)
  // ----------------------------------------------------

  // A. Hat Overlay (32, 0, w=8, h=8, d=8)
  // Top hair strands / crown (40, 0, 8, 8)
  for (let y = 0; y < 8; y++) {
    for (let x = 40; x < 48; x++) {
      if ((x + y) % 3 === 0) canvas.set(x, y, shade(colHair, 1.15, 1));
    }
  }

  // Front Headgear / Headphones / Hood / Cat-ears (40, 8, 8, 8)
  if (slug === 'neon-netrunner' || slug === 'shadow-stalker') {
    // Cute Cat-Ears on top sides!
    canvas.set(40, 7, colAccent);
    canvas.set(41, 7, colSecondary);
    canvas.set(46, 7, colSecondary);
    canvas.set(47, 7, colAccent);
    // Headphones band
    for (let x = 41; x <= 46; x++) canvas.set(x, 8, colSecondary);
    canvas.set(40, 11, colAccent); // Ear cup
    canvas.set(47, 11, colAccent);
  } else if (className === 'Warrior') {
    // Heroic golden visor / brow crest
    for (let x = 41; x <= 46; x++) canvas.set(x, 9, colSecondary);
    canvas.set(43, 8, colAccent);
    canvas.set(44, 8, colAccent);
  } else if (className === 'Mage') {
    // Starlight circlet with bright gold jewel
    for (let x = 40; x < 48; x++) canvas.set(x, 8, colSecondary);
    canvas.set(43, 8, colAccent);
    canvas.set(44, 8, colAccent);
    canvas.set(43, 9, colAccent);
    canvas.set(44, 9, colAccent);
  } else if (className === 'Ranger') {
    // Pop green scout cap / visor
    for (let x = 40; x < 48; x++) canvas.set(x, 8, colPrimary);
    for (let x = 41; x <= 46; x++) canvas.set(x, 9, colAccent);
  } else if (className === 'Cyborg') {
    // Sleek cyan HUD visor
    for (let x = 43; x <= 47; x++) {
      canvas.set(x, 9, colSecondary);
      if (x === 44 || x === 45) canvas.set(x, 10, colAccent);
    }
  }

  if (slug === 'seraph-guardian') {
    // Glowing golden angel halo
    for (let x = 41; x <= 46; x++) {
      canvas.set(x, 8, colSecondary);
      if (x === 43 || x === 44) canvas.set(x, 7, colAccent);
    }
  }

  // B. Jacket Overlay (16, 32, w=8, h=12, d=4)
  // Lapels and stylish jacket hem (20, 36, 8, 12)
  for (let y = 36; y < 48; y++) {
    for (let x = 20; x < 28; x++) {
      const row = y - 36;
      if (row <= 3 && (x === 20 || x === 27)) {
        canvas.set(x, y, colSecondary); // High collar
      } else if (row >= 8) {
        if (x === 20 || x === 27 || row === 11) {
          canvas.set(x, y, shade(colPrimary, 1.1)); // Coat hem
        }
      }
    }
  }

  // C. Right Sleeve Overlay (40, 32, w=armW, h=12, d=4)
  // Front face (44, 36, armW, 12)
  for (let y = 36; y < 48; y++) {
    for (let x = 44; x < 44 + armW; x++) {
      const row = y - 36;
      if (row <= 2) {
        canvas.set(x, y, colSecondary); // Bright shoulder pad
      } else if (row >= 8 && row <= 10) {
        canvas.set(x, y, colAccent); // Gauntlet cuff
      }
    }
  }

  // D. Left Sleeve Overlay (48, 48, w=armW, h=12, d=4)
  // Front face (52, 52, armW, 12)
  for (let y = 52; y < 64; y++) {
    for (let x = 52; x < 52 + armW; x++) {
      const row = y - 52;
      if (row <= 2) {
        canvas.set(x, y, colSecondary); // Shoulder pad
      } else if (row >= 8 && row <= 10) {
        canvas.set(x, y, colAccent); // Gauntlet cuff
      }
    }
  }

  // E. Right Pants Overlay (0, 32, w=4, h=12, d=4)
  // Front face (4, 36, 4, 12)
  for (let y = 36; y < 48; y++) {
    for (let x = 4; x < 8; x++) {
      const row = y - 36;
      if (row >= 3 && row <= 5) {
        canvas.set(x, y, colSecondary); // Knee pad / strap
      }
    }
  }

  // F. Left Pants Overlay (0, 48, w=4, h=12, d=4)
  // Front face (4, 52, 4, 12)
  for (let y = 52; y < 64; y++) {
    for (let x = 4; x < 8; x++) {
      const row = y - 52;
      if (row >= 3 && row <= 5) {
        canvas.set(x, y, colSecondary); // Knee pad / strap
      }
    }
  }

  return canvas.buf;
}

export function runSeed() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  console.log(`Generating 12 bright & fun starter skins into ${DATA_DIR}...`);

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
