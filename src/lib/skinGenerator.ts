/**
 * Solana Address deterministic Minecraft skin & character generator.
 * Creates standard 64x64 skin data and metadata.
 */
import { fnv1a, mulberry32 } from './rng';

export interface Color {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface CharacterData {
  address: string;
  name: string;
  className: string;
  element: string;
  personality: string;
  stats: {
    hp: number;
    atk: number;
    def: number;
    spd: number;
  };
  skill: string;
  story: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    hair: string;
    skin: string;
    eye: string;
  };
  /** Flattened RGBA pixels of 64x64 Minecraft skin */
  skinPixels: number[]; // size: 64 * 64 * 4
}



// Convert Hex to Color
function hexToColor(hex: string, alpha = 255): Color {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return { r, g, b, a: alpha };
}

// Convert Color to RGB string
export function colorToStyle(c: Color): string {
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${c.a / 255})`;
}

// Add random noise to color for texture
function applyNoise(c: Color, rand: () => number, amount = 12): Color {
  if (c.a === 0) return c;
  const noise = Math.floor((rand() - 0.5) * amount);
  return {
    r: Math.max(0, Math.min(255, c.r + noise)),
    g: Math.max(0, Math.min(255, c.g + noise)),
    b: Math.max(0, Math.min(255, c.b + noise)),
    a: c.a,
  };
}

const CLASSES = ['Warrior', 'Mage', 'Hacker', 'Ranger', 'Cyborg'];
const ELEMENTS = ['Cyber', 'Void', 'Inferno', 'Solana', 'Glitch'];
const PERSONALITIES = ['Brave', 'Calm', 'Sneaky', 'Glitched', 'Divine'];

const ELEMENTS_INFO: Record<
  string,
  {
    primary: string;
    secondary: string;
    accent: string;
    bgGrad: string;
  }
> = {
  Cyber: {
    primary: '#1e293b', // Dark Slate
    secondary: '#06b6d4', // Cyan
    accent: '#22c55e', // Green
    bgGrad: 'linear-gradient(135deg, #0f172a, #0891b2)',
  },
  Void: {
    primary: '#1e1b4b', // Dark Indigo
    secondary: '#8b5cf6', // Purple
    accent: '#ec4899', // Pink
    bgGrad: 'linear-gradient(135deg, #1e1b4b, #6d28d9)',
  },
  Inferno: {
    primary: '#450a0a', // Deep Red
    secondary: '#ea580c', // Orange
    accent: '#eab308', // Gold
    bgGrad: 'linear-gradient(135deg, #450a0a, #c2410c)',
  },
  Solana: {
    primary: '#064e3b', // Deep Emerald
    secondary: '#14f195', // Solana Green
    accent: '#9945ff', // Solana Purple
    bgGrad: 'linear-gradient(135deg, #022c22, #14f195)',
  },
  Glitch: {
    primary: '#111111', // Almost Black
    secondary: '#f43f5e', // Rose
    accent: '#ffffff', // White
    bgGrad: 'linear-gradient(135deg, #000000, #4c0519)',
  },
};

const STORIES: Record<string, Record<string, string>> = {
  Warrior: {
    Cyber: 'デジタルグリッドの守護者。レーザーブレードを操り、ファイアウォールを守る電脳戦士。',
    Void: '奈落の魔導と武芸を融合させ、暗黒の次元から侵入する影 of the Void の剣士。',
    Inferno: '灼熱の溶岩から鍛えられた大剣を背負い、戦場を焦土に変える紅蓮の猛将。',
    Solana: 'Solanaの高速ブロックチェーンを監視し、トランザクションの不正を許さない緑閃の騎士。',
    Glitch: 'バグとコード破壊を好む崩壊した剣士。予測不可能な軌道で時空をも切り裂く。',
  },
  Mage: {
    Cyber: 'ネットワーク上のあらゆる暗号を操り、数式によって天災を呼び起こす電子魔導士。',
    Void: '深淵の空隙から虚無のエネルギーをチャージし、存在そのものを消し去る術式を使う黒魔導士。',
    Inferno: '恒星の炉から直接火焔魔法を引き出し、すべてを灰燼に帰す太陽の賢者。',
    Solana: 'ブロックチェーンの活力そのものを魔法に変換し、癒やしと祝福をもたらすSolanaの神官。',
    Glitch: '詠唱中に呪文が壊れた結果、空間に破壊的なノイズと奇跡を召喚するカオス魔導士。',
  },
  Hacker: {
    Cyber: '世界中のあらゆるメインフレームに侵入し、データを書き換える伝説のクラッカー。',
    Void: 'ダークウェブの最深部、暗黒ネットワークに潜み、情報の影取引を行う謎の潜伏者。',
    Inferno: 'サーバーをオーバーヒートさせ、物理的に標的を融解させるファイアハッカー。',
    Solana: 'DeFiプロトコルを監査し、一瞬にして数百万ドルのスマートコントラクトを検証するセキュリティハッカー。',
    Glitch: '自らのコードすらバグらせ、無限の並行処理を行う。ネットの幻影と呼ばれるバグハッカー。',
  },
  Ranger: {
    Cyber: 'オプティカル・ステルス迷彩を身にまなり、超高精度レーザーライフルで標的を狙い撃つスナイパー。',
    Void: '暗闇に溶け込み、音もなく動く虚無の暗殺者。影から影へとテレポートする。',
    Inferno: '爆発性の火矢を連射し、包囲網を一撃で突破するインフェルノ・トラッカー。',
    Solana: 'Solanaの原始の森を駆け抜け、失われた古代トークンの秘密遺跡を探し出す若き冒険者。',
    Glitch: '時空の歪みをすり抜け、複数の位置から同時に矢を放つ、残像を伴うグリッチ・ハンター。',
  },
  Cyborg: {
    Cyber: '全身の8割を機械化し、光ファイバーの脳とスーパープロセッサを持つ超高度アンドロイド。',
    Void: 'ダークマター・リアクターを心臓部に搭載した、感情なき破壊兵器。',
    Inferno: '超高温のプラズマキャノンを右腕に装備した、戦闘用重装甲サイボーグ。',
    Solana: 'Solanaの環境エネルギーを直接動力源とし、無限のスタミナを誇るエコロジカル・メカ。',
    Glitch: 'システムエラーを起こしながら過負荷で駆動する、暴走した旧世代型戦闘兵器。',
  },
};

const SKILLS: Record<string, Record<string, string>> = {
  Warrior: {
    Cyber: 'レーザー・グリッド・スラッシュ',
    Void: 'シャドウ・ヴォイド・カリバー',
    Inferno: 'インフェルノ・イグニッション',
    Solana: 'ソラナ・ライトニング・チャージ',
    Glitch: '壊滅的エラー・カタストロフ',
  },
  Mage: {
    Cyber: 'デジタル・コーディング・レイン',
    Void: 'オブリビオン・ディメンション',
    Inferno: 'ソーラー・プロミネンス',
    Solana: 'ブロック・バリデーション・シールド',
    Glitch: 'カオス・ノイズ・スペクトル',
  },
  Hacker: {
    Cyber: 'メインフレーム・オーバーライド',
    Void: 'ダーク・ウェブ・スパイダー',
    Inferno: 'ファイアウォール・メルドダウン',
    Solana: 'スマート・コントラクト・ブリーチ',
    Glitch: 'スタック・オーバーフロー・バグ',
  },
  Ranger: {
    Cyber: 'オプティカル・レーザー・ショット',
    Void: 'ファントム・シャドウ・アロー',
    Inferno: 'デトネーション・トリガー',
    Solana: 'スピード・オブ・ライト・アロー',
    Glitch: 'ゴースト・マルチプレックス・アイ',
  },
  Cyborg: {
    Cyber: 'サイバー・インパルス・ビーム',
    Void: 'ダークマター・シンギュラリティ',
    Inferno: 'ギガ・プラズマ・キャノン',
    Solana: 'グリーン・サンライト・レイザー',
    Glitch: '暴走システム・オーバードライブ',
  },
};

// Skin painting helpers
function setPixel(
  pixels: Color[],
  x: number,
  y: number,
  color: Color,
  rand: () => number,
  noiseAmount = 10
) {
  if (x < 0 || x >= 64 || y < 0 || y >= 64) return;
  const idx = y * 64 + x;
  const textured = applyNoise(color, rand, noiseAmount);
  pixels[idx] = textured;
}

// Draw a flat colored cuboid on Minecraft Skin
function drawSkinBox(
  pixels: Color[],
  startX: number,
  startY: number,
  d: number, // depth (Z)
  h: number, // height (Y)
  w: number, // width (X)
  faceColors: {
    top?: Color | Color[];
    bottom?: Color | Color[];
    right?: Color | Color[];
    front?: Color | Color[];
    left?: Color | Color[];
    back?: Color | Color[];
  },
  rand: () => number,
  noise = 10
) {
  const drawFace = (
    fx: number,
    fy: number,
    fw: number,
    fh: number,
    colorOrArray?: Color | Color[]
  ) => {
    if (!colorOrArray) return;
    const isArray = Array.isArray(colorOrArray);
    for (let dy = 0; dy < fh; dy++) {
      for (let dx = 0; dx < fw; dx++) {
        const color = isArray
          ? (colorOrArray as Color[])[dy * fw + dx]
          : (colorOrArray as Color);
        if (color && color.a > 0) {
          setPixel(pixels, fx + dx, fy + dy, color, rand, noise);
        }
      }
    }
  };

  // Minecraft layout
  drawFace(startX + d, startY, w, d, faceColors.top);
  drawFace(startX + d + w, startY, w, d, faceColors.bottom);
  drawFace(startX, startY + d, d, h, faceColors.right);
  drawFace(startX + d, startY + d, w, h, faceColors.front);
  drawFace(startX + d + w, startY + d, d, h, faceColors.left);
  drawFace(startX + d + w + d, startY + d, w, h, faceColors.back);
}

// Generate the whole character skin and properties
export function generateCharacterData(address: string, stage = 6): CharacterData {
  const seed = fnv1a(address);
  const rand = mulberry32(seed);

  // 1. Determine Story metadata
  const className = CLASSES[Math.floor(rand() * CLASSES.length)];
  const element = stage === 6 ? 'Angel (古代神話)' : ELEMENTS[Math.floor(rand() * ELEMENTS.length)];
  const personality = stage === 6 ? 'Divine (神聖)' : PERSONALITIES[Math.floor(rand() * PERSONALITIES.length)];

  const name = stage === 6 
    ? `ArkAngel-${address.slice(0, 3)}${address.slice(-3)}`
    : `Sol${className}-${address.slice(0, 3)}${address.slice(-3)}`;

  // Random base stats (boosted for stage 6 ancient)
  const stats = {
    hp: stage === 6 ? 99 : Math.floor(rand() * 40) + 60,
    atk: stage === 6 ? 99 : Math.floor(rand() * 40) + 60,
    def: stage === 6 ? 99 : Math.floor(rand() * 40) + 60,
    spd: stage === 6 ? 99 : Math.floor(rand() * 40) + 60,
  };
  const story = stage === 6 
    ? 'オンチェーンの究極進化。神聖なる光の加護を受け、全ネットワークを照らす超越守護者。'
    : STORIES[className]?.[element] || '謎に包まれたブロックチェーンの住人。';
  const skill = stage === 6
    ? 'ジャスティス・ゴールド・ヘイロー'
    : SKILLS[className]?.[element] || '謎の呪文';

  // Colors
  const palette = stage === 6 
    ? { primary: '#ffffff', secondary: '#fbbf24', accent: '#fef08a', bgGrad: 'linear-gradient(135deg, #ffffff, #fbbf24)' }
    : ELEMENTS_INFO[element];
  const colorPrimary = hexToColor(palette.primary);
  const colorSecondary = hexToColor(palette.secondary);
  const colorAccent = hexToColor(palette.accent);

  // Deterministic skin tones and hair
  const skinTones = ['#ffdbac', '#f1c27d', '#e0ac69', '#c68642', '#cbd5e1'];
  const skinColorStr = stage === 6 ? '#ffdbac' : (element === 'Cyborg' ? '#cbd5e1' : skinTones[Math.floor(rand() * skinTones.length)]);
  const skinColor = hexToColor(skinColorStr);

  const hairColorStr = stage === 6 ? '#ffffff' : ['#090d16', '#2d1b09', '#f39c12', '#7f8c8d', '#d35400', '#2ecc71', '#9b59b6', '#ffffff'][Math.floor(rand() * 8)];
  const hairColor = hexToColor(hairColorStr);

  const eyeColorStr = stage === 6 ? '#fbbf24' : [palette.secondary, palette.accent, '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#ec4899'][Math.floor(rand() * 7)];
  const eyeColor = hexToColor(eyeColorStr);

  // Initialize pixels array (RGBA transparent)
  const pixels: Color[] = [];
  for (let i = 0; i < 64 * 64; i++) {
    pixels.push({ r: 0, g: 0, b: 0, a: 0 });
  }

  // 2. Generate Pixel layout
  // Helper to build 8x8 Head Front Face
  const makeHeadFront = (): Color[] => {
    const face: Color[] = new Array(64).fill(skinColor);
    // Hair on top (rows 0, 1, 2) and sides
    for (let x = 0; x < 8; x++) {
      face[0 * 8 + x] = hairColor;
      face[1 * 8 + x] = hairColor;
    }
    face[2 * 8 + 0] = hairColor;
    face[2 * 8 + 7] = hairColor;
    face[3 * 8 + 0] = hairColor;
    face[3 * 8 + 7] = hairColor;
    face[4 * 8 + 0] = hairColor;
    face[4 * 8 + 7] = hairColor;

    // Eyes
    face[4 * 8 + 1] = hexToColor('#ffffff');
    face[4 * 8 + 2] = eyeColor;
    face[4 * 8 + 5] = eyeColor;
    face[4 * 8 + 6] = hexToColor('#ffffff');

    // Mouth
    face[6 * 8 + 3] = hexToColor('#e11d48');
    face[6 * 8 + 4] = hexToColor('#e11d48');

    return face;
  };

  const headFront = makeHeadFront();

  // Draw Head Base (0, 0) - w=8, h=8, d=8
  drawSkinBox(
    pixels,
    0,
    0,
    8,
    8,
    8,
    {
      top: hairColor,
      bottom: skinColor,
      right: hairColor,
      front: headFront,
      left: hairColor,
      back: hairColor,
    },
    rand,
    8
  );

  // 3. Draw Body Base (16, 16) - w=4, h=12, d=8
  const makeBodyFront = (): Color[] => {
    const f: Color[] = [];
    for (let y = 0; y < 12; y++) {
      for (let x = 0; x < 8; x++) {
        let c = colorPrimary;
        if (y === 0) c = skinColor;
        else if (y < 4) c = colorPrimary;
        else if (y < 10) c = colorSecondary;
        else c = colorPrimary;

        // Accent Core Reactor
        if (y >= 4 && y <= 6 && x >= 3 && x <= 4) {
          c = colorAccent;
        }
        f.push(c);
      }
    }
    return f;
  };

  drawSkinBox(
    pixels,
    16,
    16,
    4,
    12,
    8,
    {
      top: colorPrimary,
      bottom: colorPrimary,
      right: colorPrimary,
      front: makeBodyFront(),
      left: colorPrimary,
      back: colorPrimary,
    },
    rand,
    12
  );

  // 4. Arms and Legs
  const makeLegFront = (): Color[] => {
    const f: Color[] = [];
    for (let y = 0; y < 12; y++) {
      for (let x = 0; x < 4; x++) {
        let c = colorPrimary;
        if (y >= 8) c = colorSecondary;
        if (y === 11 && (x === 0 || x === 3)) c = colorAccent;
        f.push(c);
      }
    }
    return f;
  };

  // Right Leg (0, 16)
  drawSkinBox(
    pixels,
    0,
    16,
    4,
    12,
    4,
    {
      top: colorPrimary,
      bottom: colorSecondary,
      right: colorPrimary,
      front: makeLegFront(),
      left: colorPrimary,
      back: colorPrimary,
    },
    rand,
    10
  );

  // Left Leg (16, 48)
  drawSkinBox(
    pixels,
    16,
    48,
    4,
    12,
    4,
    {
      top: colorPrimary,
      bottom: colorSecondary,
      right: colorPrimary,
      front: makeLegFront(),
      left: colorPrimary,
      back: colorPrimary,
    },
    rand,
    10
  );

  const makeArmFront = (): Color[] => {
    const f: Color[] = [];
    for (let y = 0; y < 12; y++) {
      for (let x = 0; x < 4; x++) {
        let c = colorPrimary;
        if (y >= 6) c = skinColor;
        if (y >= 10) c = colorSecondary;
        f.push(c);
      }
    }
    return f;
  };

  // Right Arm (40, 16)
  drawSkinBox(
    pixels,
    40,
    16,
    4,
    12,
    4,
    {
      top: colorPrimary,
      bottom: skinColor,
      right: colorPrimary,
      front: makeArmFront(),
      left: colorPrimary,
      back: colorPrimary,
    },
    rand,
    10
  );

  // Left Arm (32, 48)
  drawSkinBox(
    pixels,
    32,
    48,
    4,
    12,
    4,
    {
      top: colorPrimary,
      bottom: skinColor,
      right: colorPrimary,
      front: makeArmFront(),
      left: colorPrimary,
      back: colorPrimary,
    },
    rand,
    10
  );

  // 5. OVERLAYS (Accessories) - HIGHLY DISTINCT BY ELEMENT
  // Head Overlay (Hat) (32, 0)
  const makeHatFront = (): (Color | null)[] => {
    const f: (Color | null)[] = new Array(64).fill(null);
    
    if (stage === 6) {
      // Angel Halo: Golden floating crown at the top
      for (let x = 1; x <= 6; x++) {
        f[0 * 8 + x] = colorSecondary;
        f[1 * 8 + x] = colorAccent;
      }
      f[1 * 8 + 1] = null;
      f[1 * 8 + 6] = null;
      return f;
    }

    if (element === 'Cyber') {
      // Cyber Visor: Sleek VR Goggles / Visor (rows 3, 4)
      for (let x = 1; x <= 6; x++) {
        f[3 * 8 + x] = { ...colorSecondary, a: 220 };
        f[4 * 8 + x] = { ...colorSecondary, a: 220 };
      }
      // Cyber Headphones on sides
      f[4 * 8 + 0] = colorAccent;
      f[4 * 8 + 7] = colorAccent;
      f[5 * 8 + 0] = colorAccent;
      f[5 * 8 + 7] = colorAccent;
    } else if (element === 'Void') {
      // Wizard Hood / Galaxy Cowl: Wrap head in deep purple
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          if (x === 0 || x === 7 || y === 0 || y === 1) {
            f[y * 8 + x] = colorSecondary; // purple hood borders
          }
        }
      }
      f[2 * 8 + 1] = colorAccent;
      f[2 * 8 + 6] = colorAccent;
    } else if (element === 'Inferno') {
      // Demon Horns: Upward red spikes on top-left and top-right
      f[0 * 8 + 1] = colorSecondary;
      f[1 * 8 + 1] = colorSecondary;
      f[2 * 8 + 1] = colorAccent;
      f[0 * 8 + 6] = colorSecondary;
      f[1 * 8 + 6] = colorSecondary;
      f[2 * 8 + 6] = colorAccent;
    } else if (element === 'Solana') {
      // Leaves Crown / Elven Ears: green crown + pointed ears
      for (let x = 1; x <= 6; x++) {
        if (x % 2 === 1) f[2 * 8 + x] = colorAccent;
        f[3 * 8 + x] = colorSecondary;
      }
      // Pointy Ears
      f[4 * 8 + 0] = skinColor;
      f[3 * 8 + 0] = skinColor;
      f[4 * 8 + 7] = skinColor;
      f[3 * 8 + 7] = skinColor;
    } else if (element === 'Glitch') {
      // Glitchband: horizontal pixel shift / broken band
      for (let x = 0; x < 8; x++) {
        if ((x + seed) % 3 === 0) f[3 * 8 + x] = colorSecondary;
        if ((x + seed) % 3 === 1) f[4 * 8 + x] = colorAccent;
      }
    }
    return f;
  };

  const hatFront = makeHatFront();
  drawSkinBox(
    pixels,
    32,
    0,
    8,
    8,
    8,
    {
      front: hatFront.map((c) => c || { r: 0, g: 0, b: 0, a: 0 }),
      top: stage === 6 || className === 'Mage' ? colorSecondary : undefined,
    },
    rand,
    5
  );

  // Body Overlay (Jacket) (16, 32)
  const makeJacketFront = (): (Color | null)[] => {
    const f: (Color | null)[] = new Array(8 * 12).fill(null);
    
    if (stage === 6) {
      // Angel Breastplate: Pure white armor with gold chest cross
      for (let y = 0; y < 12; y++) {
        for (let x = 0; x < 8; x++) {
          if (x === 3 || x === 4 || y === 4 || y === 5) {
            f[y * 8 + x] = colorSecondary; // gold cross
          } else if (y >= 1 && y <= 10) {
            f[y * 8 + x] = colorPrimary; // white plates
          }
        }
      }
      return f;
    }

    if (element === 'Cyber') {
      // Cyber Harness / Neon Jacket: X harness lines
      for (let y = 1; y < 11; y++) {
        f[y * 8 + y % 8] = colorSecondary;
        f[y * 8 + (7 - y % 8)] = colorSecondary;
      }
    } else if (element === 'Void') {
      // Nebula Cape: starry sparkles in the center
      for (let y = 2; y < 10; y++) {
        f[y * 8 + 3] = colorSecondary;
        f[y * 8 + 4] = colorSecondary;
        if (y % 3 === 0) {
          f[y * 8 + 2] = colorAccent;
          f[y * 8 + 5] = colorAccent;
        }
      }
    } else if (element === 'Inferno') {
      // Lava Armor: glowing molten core
      for (let y = 3; y < 9; y++) {
        for (let x = 2; x < 6; x++) {
          f[y * 8 + x] = colorSecondary;
        }
      }
      f[5 * 8 + 3] = colorAccent;
      f[5 * 8 + 4] = colorAccent;
    } else if (element === 'Solana') {
      // Vine Wraps / Elven Cloak
      for (let y = 1; y < 11; y += 2) {
        f[y * 8 + 1] = colorSecondary;
        f[y * 8 + 6] = colorSecondary;
        f[(y + 1) * 8 + 2] = colorAccent;
        f[(y + 1) * 8 + 5] = colorAccent;
      }
    } else if (element === 'Glitch') {
      // Noise Blocks
      for (let i = 0; i < 20; i++) {
        const ry = Math.floor(rand() * 12);
        const rx = Math.floor(rand() * 8);
        f[ry * 8 + rx] = rand() > 0.5 ? colorSecondary : colorAccent;
      }
    }
    return f;
  };

  drawSkinBox(
    pixels,
    16,
    32,
    4,
    12,
    8,
    {
      front: makeJacketFront().map((c) => c || { r: 0, g: 0, b: 0, a: 0 }),
    },
    rand,
    5
  );

  // Flatten colors into output skinPixels (size 64 * 64 * 4)
  const skinPixelsArray = new Array(64 * 64 * 4);
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const idx = y * 64 + x;
      const oIdx = idx * 4;
      const c = pixels[idx];
      skinPixelsArray[oIdx] = c.r;
      skinPixelsArray[oIdx + 1] = c.g;
      skinPixelsArray[oIdx + 2] = c.b;
      skinPixelsArray[oIdx + 3] = c.a;
    }
  }

  return {
    address,
    name,
    className,
    element,
    personality,
    stats,
    skill,
    story,
    colors: {
      primary: palette.primary,
      secondary: palette.secondary,
      accent: palette.accent,
      hair: hairColorStr,
      skin: skinColorStr,
      eye: eyeColorStr,
    },
    skinPixels: skinPixelsArray,
  };
}

/** Overlay parts unlock at these stages (limbs=sleeves+pants). */
export const OVERLAY_UNLOCK = { limbs: 2, jacket: 4, hat: 6 } as const;

/**
 * Compose the 16x32 front view from a 64x64 skin.
 * Returns view[y][x] = Color (a>0) or null (transparent).
 * Single source of truth shared by SVG rendering and canvas components.
 */
export function computeFrontView(
  skinPixels: number[],
  stage: number,
): (Color | null)[][] {
  const getSkinPixel = (sx: number, sy: number): Color => {
    if (sx < 0 || sx >= 64 || sy < 0 || sy >= 64) {
      return { r: 0, g: 0, b: 0, a: 0 };
    }
    const idx = (sy * 64 + sx) * 4;
    return {
      r: skinPixels[idx],
      g: skinPixels[idx + 1],
      b: skinPixels[idx + 2],
      a: skinPixels[idx + 3],
    };
  };

  const view: (Color | null)[][] = [];

  for (let ay = 0; ay < 32; ay++) {
    const row: (Color | null)[] = [];
    for (let ax = 0; ax < 16; ax++) {
      let pixelColor: Color = { r: 0, g: 0, b: 0, a: 0 };

      if (ay < 8) {
        if (ax >= 4 && ax < 12) {
          const sx = 8 + (ax - 4);
          const sy = 8 + ay;
          pixelColor = getSkinPixel(sx, sy);
          
          if (stage >= OVERLAY_UNLOCK.hat) {
            const osx = 40 + (ax - 4);
            const osy = 8 + ay;
            const overlay = getSkinPixel(osx, osy);
            if (overlay.a > 0) pixelColor = overlay;
          }
        }
      } else if (ay < 20) {
        const bodyY = ay - 8;
        if (ax >= 4 && ax < 12) {
          const sx = 20 + (ax - 4);
          const sy = 20 + bodyY;
          pixelColor = getSkinPixel(sx, sy);
          
          if (stage >= OVERLAY_UNLOCK.jacket) {
            const osx = 20 + (ax - 4);
            const osy = 36 + bodyY;
            const overlay = getSkinPixel(osx, osy);
            if (overlay.a > 0) pixelColor = overlay;
          }
        } else if (ax < 4) {
          const sx = 36 + ax;
          const sy = 52 + bodyY;
          pixelColor = getSkinPixel(sx, sy);
          
          if (stage >= OVERLAY_UNLOCK.limbs) {
            const osx = 52 + ax;
            const osy = 52 + bodyY;
            const overlay = getSkinPixel(osx, osy);
            if (overlay.a > 0) pixelColor = overlay;
          }
        } else {
          const armX = ax - 12;
          const sx = 44 + armX;
          const sy = 20 + bodyY;
          pixelColor = getSkinPixel(sx, sy);
          
          if (stage >= OVERLAY_UNLOCK.limbs) {
            const osx = 44 + armX;
            const osy = 36 + bodyY;
            const overlay = getSkinPixel(osx, osy);
            if (overlay.a > 0) pixelColor = overlay;
          }
        }
      } else {
        const legY = ay - 20;
        if (ax >= 4 && ax < 8) {
          const sx = 20 + (ax - 4);
          const sy = 52 + legY;
          pixelColor = getSkinPixel(sx, sy);
          
          if (stage >= OVERLAY_UNLOCK.limbs) {
            const osx = 4 + (ax - 4);
            const osy = 52 + legY;
            const overlay = getSkinPixel(osx, osy);
            if (overlay.a > 0) pixelColor = overlay;
          }
        } else if (ax >= 8 && ax < 12) {
          const legX = ax - 8;
          const sx = 4 + legX;
          const sy = 20 + legY;
          pixelColor = getSkinPixel(sx, sy);
          
          if (stage >= OVERLAY_UNLOCK.limbs) {
            const osx = 4 + legX;
            const osy = 36 + legY;
            const overlay = getSkinPixel(osx, osy);
            if (overlay.a > 0) pixelColor = overlay;
          }
        }
      }

      if (pixelColor.a > 0) {
        row.push(pixelColor);
      } else {
        row.push(null);
      }
    }
    view.push(row);
  }

  return view;
}

// Generate static SVG of 16x32 character front view
export function generateAvatarSvg(address: string, stage = 6): string {
  const charData = generateCharacterData(address, stage);
  const { skinPixels } = charData;

  const view = computeFrontView(skinPixels, stage);
  const rects: string[] = [];

  for (let ay = 0; ay < 32; ay++) {
    for (let ax = 0; ax < 16; ax++) {
      const pixelColor = view[ay][ax];
      if (pixelColor) {
        const fill = `rgba(${pixelColor.r},${pixelColor.g},${pixelColor.b},${pixelColor.a / 255})`;
        // Center the 16-pixel character inside the 32x32 canvas (add 8px left padding)
        rects.push(`<rect x="${ax + 8}" y="${ay}" width="1" height="1" fill="${fill}"/>`);
      }
    }
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">` +
    rects.join('') +
    `</svg>`
  );
}

