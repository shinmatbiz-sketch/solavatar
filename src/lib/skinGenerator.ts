/**
 * Solana Address deterministic Minecraft skin & character generator.
 * Creates standard 64x64 skin data and metadata.
 */
import { fnv1a, mulberry32 } from './rng';
import type { SkinRecipe } from './skin/catalog/types';
import { composeSkinFromCatalog } from './skin/composer';
import {
  ANCIENT_STAGE,
  CLASSES,
  ELEMENTS,
  PERSONALITIES,
  ELEMENTS_INFO,
  STORIES,
  SKILLS,
} from './skin/data';
import {
  colorToStyle,
  type Color,
} from './skin/paint';

// Re-exported so existing consumers (avatarCanvas.ts) keep importing from here.
export { colorToStyle };
export type { Color };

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
  skinRecipe?: SkinRecipe;
}

// Generate the whole character skin and properties
export function generateCharacterData(address: string, stage = ANCIENT_STAGE): CharacterData {
  const seed = fnv1a(address);
  const rand = mulberry32(seed);

  // 1. Determine Story metadata (RNG order strictly preserved for 100% metadata invariance)
  const className = CLASSES[Math.floor(rand() * CLASSES.length)];
  const element = stage === ANCIENT_STAGE ? 'Angel (古代神話)' : ELEMENTS[Math.floor(rand() * ELEMENTS.length)];
  const personality = stage === ANCIENT_STAGE ? 'Divine (神聖)' : PERSONALITIES[Math.floor(rand() * PERSONALITIES.length)];

  const name = stage === ANCIENT_STAGE 
    ? `ArkAngel-${address.slice(0, 3)}${address.slice(-3)}`
    : `Sol${className}-${address.slice(0, 3)}${address.slice(-3)}`;

  // Random base stats (boosted for stage 6 ancient)
  const stats = {
    hp: stage === ANCIENT_STAGE ? 99 : Math.floor(rand() * 40) + 60,
    atk: stage === ANCIENT_STAGE ? 99 : Math.floor(rand() * 40) + 60,
    def: stage === ANCIENT_STAGE ? 99 : Math.floor(rand() * 40) + 60,
    spd: stage === ANCIENT_STAGE ? 99 : Math.floor(rand() * 40) + 60,
  };
  const story = stage === ANCIENT_STAGE 
    ? 'オンチェーンの究極進化。神聖なる光の加護を受け、全ネットワークを照らす超越守護者。'
    : STORIES[className]?.[element] || '謎に包まれたブロックチェーンの住人。';
  const skill = stage === ANCIENT_STAGE
    ? 'ジャスティス・ゴールド・ヘイロー'
    : SKILLS[className]?.[element] || '謎の呪文';

  // Colors
  const palette = stage === ANCIENT_STAGE 
    ? { primary: '#ffffff', secondary: '#fbbf24', accent: '#fef08a', bgGrad: 'linear-gradient(135deg, #ffffff, #fbbf24)' }
    : ELEMENTS_INFO[element];

  // Deterministic skin tones and hair
  const skinTones = ['#ffdbac', '#f1c27d', '#e0ac69', '#c68642', '#cbd5e1'];
  const skinColorStr = stage === ANCIENT_STAGE ? '#ffdbac' : (element === 'Cyborg' ? '#cbd5e1' : skinTones[Math.floor(rand() * skinTones.length)]);

  const hairColorStr = stage === ANCIENT_STAGE ? '#ffffff' : ['#090d16', '#2d1b09', '#f39c12', '#7f8c8d', '#d35400', '#2ecc71', '#9b59b6', '#ffffff'][Math.floor(rand() * 8)];

  const eyeColorStr = stage === ANCIENT_STAGE ? '#fbbf24' : [palette.secondary, palette.accent, '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#ec4899'][Math.floor(rand() * 7)];

  // Compose 64x64 skin using 2~3 part deterministic synthesis
  const composed = composeSkinFromCatalog({
    address,
    stage,
    element,
    className,
    targetSkinHex: skinColorStr,
    palette: {
      primary: palette.primary,
      secondary: palette.secondary,
      accent: palette.accent,
    },
  });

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
    skinPixels: composed.skinPixels,
    skinRecipe: composed.recipe,
  };
}

/** Overlay parts unlock at these stages (limbs=sleeves+pants). */
export const OVERLAY_UNLOCK = { hair: 1, limbs: 2, jacket: 4, hat: 5 } as const;

// Re-exported so UI components can import the top stage from here.
export { ANCIENT_STAGE };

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
          
          if (stage >= OVERLAY_UNLOCK.hair) {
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
export function generateAvatarSvg(address: string, stage = ANCIENT_STAGE): string {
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
