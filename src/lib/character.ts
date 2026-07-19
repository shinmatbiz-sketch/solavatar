/**
 * Deterministic pixel-art character generation.
 * Same address + stage always yields the identical SVG string.
 *
 * Mask legend: '.'=empty  B=body  E=eye  W=belly/highlight  A=accent
 */

const EGG = [
  '....BBBB....',
  '...BBBBBB...',
  '..BBBBBBBB..',
  '..BBBBBBBB..',
  '.BBBBBBBBBB.',
  '.BBABBBBABB.',
  '.BABBAABBAB.',
  '.BBBBBBBBBB.',
  '.BBBBBBBBBB.',
  '..BBBBBBBB..',
  '...BBBBBB...',
  '....BBBB....',
];

const HATCHLING = [
  '............',
  '....BBBB....',
  '...BBBBBB...',
  '..BBBBBBBB..',
  '..BEBBBBEB..',
  '..BBBBBBBB..',
  '..BBBWWBBB..',
  '..BBWWWWBB..',
  '...BBBBBB...',
  '....B..B....',
  '...BB..BB...',
  '............',
];

const ADULT = [
  '..B......B..',
  '..BB....BB..',
  '..BBBBBBBB..',
  '.BBBBBBBBBB.',
  '.BBEBBBBEBB.',
  '.BBBBBBBBBB.',
  'BBBBWWWWBBBB',
  'B.BBWWWWBB.B',
  '..BBWWWWBB..',
  '..BBBBBBBB..',
  '..BB....BB..',
  '.BB......BB.',
];

const EVOLVED = [
  '.A.B....B.A.',
  '..BBB..BBB..',
  '..BBBBBBBB..',
  '.BBBBBBBBBB.',
  'ABBEBBBBEBBA',
  'ABBBBBBBBBBA',
  '.BBBWWWWBBB.',
  'B.BBWWWWBB.B',
  '..BBWWWWBB..',
  '..BBBBBBBB..',
  '..BB....BB..',
  '.BBA....ABB.',
];

const HYPER = [
  '.B.A....A.B.',
  '.BB.B..B.BB.',
  '..BBBBBBBB..',
  '.BBBBBBBBBB.',
  'ABBEBBBBEBBA',
  'AABBBBBBBBAA',
  '.BBBWWWWBBB.',
  'B.BBWWWWBB.B',
  'B.BBWWWWBB.B',
  '..BBBBBBBB..',
  '..BB....BB..',
  '.BBA....ABB.',
];

const LEGEND = [
  '..A..........A..',
  '.A.B........B.A.',
  '..BBB......BBB..',
  '...BBBBBBBBBB...',
  '..BBBBBBBBBBBB..',
  '.ABBEBBBBBBEBBA.',
  '.ABBBBBBBBBBBBA.',
  'AABBBWWWWWWBBBAA',
  'A.BBBWWWWWWBBB.A',
  '..BBBWWWWWWBBB..',
  '..BBBBBBBBBBBB..',
  '...BBBBBBBBBB...',
  '..BBB......BBB..',
  '..BB........BB..',
  '.BBA........ABB.',
  '................',
];

const MYTHIC = [
  'A....A....A....A',
  '..A..B....B..A..',
  '....BBB..BBB....',
  '...BBBBBBBBBB...',
  '..BBBBBBBBBBBB..',
  'A.BBEBBBBBBEBB.A',
  '..BBBBBAABBBBB..',
  '.ABBBWWWWWWBBBA.',
  'A.BBBWWWWWWBBB.A',
  '..BBBWWWWWWBBB..',
  '..BBBBBBBBBBBB..',
  'A..BBBBBBBBBB..A',
  '....BBB..BBB....',
  '..A.BB....BB.A..',
  '.BBA........ABB.',
  'A....A....A....A',
];

const ANCIENT = [
  '...G...GG...G...',
  '...GG..GG..GG...',
  '....GGBBBBGG....',
  '...BBBBBBBBBB...',
  '..BBBBBEEBBBBB..',
  'G.BBEBBBBBBEBB.G',
  '..BBBBBGGBBBBB..',
  '.GBBBWWWWWWBBBG.',
  'G.BBBWWWWWWBBB.G',
  '..BBBWWWWWWBBB..',
  '..BBBBBBBBBBBB..',
  'G..BBBBBBBBBB..G',
  '....BBB..BBB....',
  '...GBB....BBG...',
  '..GGA......AGG..',
  '...G...GG...G...',
];

const MASKS = [EGG, HATCHLING, ADULT, EVOLVED, HYPER, LEGEND, MYTHIC, ANCIENT];
const MAX_STAGE = MASKS.length - 1;

/** Fixed ancient-gold — stage-derived, independent of the address hue. */
const GOLD = '#f2c14e';

/** FNV-1a 32-bit hash of a string. */
function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 PRNG — deterministic from seed. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface CharacterPixels {
  size: number;
  /** grid[y][x] is '.', 'B', 'E', 'W', 'A' or 'G' */
  grid: string[][];
  colors: Record<string, string>;
}

/** Deterministic pixel grid + palette — shared by SVG and OGP rendering. */
export function generateCharacterPixels(
  address: string,
  stage: number,
): CharacterPixels {
  const clamped = Math.max(0, Math.min(MAX_STAGE, Math.floor(stage)));
  const rand = mulberry32(fnv1a(address) ^ (clamped * 0x9e3779b9));
  const hue = Math.floor(rand() * 360);

  // Hue is address-derived identity; saturation/lightness step up with rank.
  const vivid = clamped >= 5;
  const colors: Record<string, string> = {
    B: vivid ? `hsl(${hue} 74% 58%)` : `hsl(${hue} 62% 55%)`,
    E: '#1b1e2b',
    W: `hsl(${hue} 35% 92%)`,
    A: vivid
      ? `hsl(${(hue + 45) % 360} 92% 66%)`
      : `hsl(${(hue + 45) % 360} 82% 62%)`,
    G: GOLD,
  };

  // Copy the stage mask, then sprinkle symmetric accent pixels for individuality.
  const mask = MASKS[clamped];
  const size = mask.length;
  const grid = mask.map((row) => row.split(''));
  for (let y = 2; y < size - 2; y++) {
    if (rand() < 0.45) {
      const x = 1 + Math.floor(rand() * (size / 2 - 1));
      const mx = size - 1 - x;
      if (grid[y][x] === 'B' && grid[y][mx] === 'B') {
        grid[y][x] = 'A';
        grid[y][mx] = 'A';
      }
    }
  }

  return { size, grid, colors };
}

export function generateCharacterSvg(address: string, stage: number): string {
  const { size, grid, colors } = generateCharacterPixels(address, stage);
  const rects: string[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cell = grid[y][x];
      if (cell === '.') continue;
      rects.push(
        `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[cell]}"/>`,
      );
    }
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">` +
    rects.join('') +
    '</svg>'
  );
}
