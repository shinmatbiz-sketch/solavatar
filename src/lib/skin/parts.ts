/**
 * Front-face pixel builders for each body part of the Minecraft skin.
 * Extracted from generateCharacterData's closures; the enclosing state is now
 * passed explicitly via SkinCtx. Only makeJacketFront consumes `rand` (Glitch
 * branch), so callers MUST invoke these in the original order to preserve the
 * deterministic RNG sequence.
 */
import { hexToColor, type Color } from './paint';
import { ANCIENT_STAGE } from './data';

export interface SkinCtx {
  rand: () => number;
  stage: number;
  element: string;
  seed: number;
  skinColor: Color;
  hairColor: Color;
  eyeColor: Color;
  colorPrimary: Color;
  colorSecondary: Color;
  colorAccent: Color;
}

// Helper to build 8x8 Head Front Face
export function makeHeadFront(ctx: SkinCtx): Color[] {
  const face: Color[] = new Array(64).fill(ctx.skinColor);
  // Hair on top (rows 0, 1, 2) and sides
  for (let x = 0; x < 8; x++) {
    face[0 * 8 + x] = ctx.hairColor;
    face[1 * 8 + x] = ctx.hairColor;
  }
  face[2 * 8 + 0] = ctx.hairColor;
  face[2 * 8 + 7] = ctx.hairColor;
  face[3 * 8 + 0] = ctx.hairColor;
  face[3 * 8 + 7] = ctx.hairColor;
  face[4 * 8 + 0] = ctx.hairColor;
  face[4 * 8 + 7] = ctx.hairColor;

  // Eyes
  face[4 * 8 + 1] = hexToColor('#ffffff');
  face[4 * 8 + 2] = ctx.eyeColor;
  face[4 * 8 + 5] = ctx.eyeColor;
  face[4 * 8 + 6] = hexToColor('#ffffff');

  // Mouth
  face[6 * 8 + 3] = hexToColor('#e11d48');
  face[6 * 8 + 4] = hexToColor('#e11d48');

  return face;
}

export function makeBodyFront(ctx: SkinCtx): Color[] {
  const f: Color[] = [];
  for (let y = 0; y < 12; y++) {
    for (let x = 0; x < 8; x++) {
      let c = ctx.colorPrimary;
      if (y === 0) c = ctx.skinColor;
      else if (y < 4) c = ctx.colorPrimary;
      else if (y < 10) c = ctx.colorSecondary;
      else c = ctx.colorPrimary;

      // Accent Core Reactor
      if (y >= 4 && y <= 6 && x >= 3 && x <= 4) {
        c = ctx.colorAccent;
      }
      f.push(c);
    }
  }
  return f;
}

export function makeLegFront(ctx: SkinCtx): Color[] {
  const f: Color[] = [];
  for (let y = 0; y < 12; y++) {
    for (let x = 0; x < 4; x++) {
      let c = ctx.colorPrimary;
      if (y >= 8) c = ctx.colorSecondary;
      if (y === 11 && (x === 0 || x === 3)) c = ctx.colorAccent;
      f.push(c);
    }
  }
  return f;
}

export function makeArmFront(ctx: SkinCtx): Color[] {
  const f: Color[] = [];
  for (let y = 0; y < 12; y++) {
    for (let x = 0; x < 4; x++) {
      let c = ctx.colorPrimary;
      if (y >= 6) c = ctx.skinColor;
      if (y >= 10) c = ctx.colorSecondary;
      f.push(c);
    }
  }
  return f;
}

// Head Overlay (Hat)
export function makeHatFront(ctx: SkinCtx): (Color | null)[] {
  const f: (Color | null)[] = new Array(64).fill(null);

  if (ctx.stage === ANCIENT_STAGE) {
    // Angel Halo: Golden floating crown at the top
    for (let x = 1; x <= 6; x++) {
      f[0 * 8 + x] = ctx.colorSecondary;
      f[1 * 8 + x] = ctx.colorAccent;
    }
    f[1 * 8 + 1] = null;
    f[1 * 8 + 6] = null;
    return f;
  }

  if (ctx.element === 'Cyber') {
    // Cyber Visor: Sleek VR Goggles / Visor (rows 3, 4)
    for (let x = 1; x <= 6; x++) {
      f[3 * 8 + x] = { ...ctx.colorSecondary, a: 220 };
      f[4 * 8 + x] = { ...ctx.colorSecondary, a: 220 };
    }
    // Cyber Headphones on sides
    f[4 * 8 + 0] = ctx.colorAccent;
    f[4 * 8 + 7] = ctx.colorAccent;
    f[5 * 8 + 0] = ctx.colorAccent;
    f[5 * 8 + 7] = ctx.colorAccent;
  } else if (ctx.element === 'Void') {
    // Wizard Hood / Galaxy Cowl: Wrap head in deep purple
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if (x === 0 || x === 7 || y === 0 || y === 1) {
          f[y * 8 + x] = ctx.colorSecondary; // purple hood borders
        }
      }
    }
    f[2 * 8 + 1] = ctx.colorAccent;
    f[2 * 8 + 6] = ctx.colorAccent;
  } else if (ctx.element === 'Inferno') {
    // Demon Horns: Upward red spikes on top-left and top-right
    f[0 * 8 + 1] = ctx.colorSecondary;
    f[1 * 8 + 1] = ctx.colorSecondary;
    f[2 * 8 + 1] = ctx.colorAccent;
    f[0 * 8 + 6] = ctx.colorSecondary;
    f[1 * 8 + 6] = ctx.colorSecondary;
    f[2 * 8 + 6] = ctx.colorAccent;
  } else if (ctx.element === 'Solana') {
    // Leaves Crown / Elven Ears: green crown + pointed ears
    for (let x = 1; x <= 6; x++) {
      if (x % 2 === 1) f[2 * 8 + x] = ctx.colorAccent;
      f[3 * 8 + x] = ctx.colorSecondary;
    }
    // Pointy Ears
    f[4 * 8 + 0] = ctx.skinColor;
    f[3 * 8 + 0] = ctx.skinColor;
    f[4 * 8 + 7] = ctx.skinColor;
    f[3 * 8 + 7] = ctx.skinColor;
  } else if (ctx.element === 'Glitch') {
    // Glitchband: horizontal pixel shift / broken band
    for (let x = 0; x < 8; x++) {
      if ((x + ctx.seed) % 3 === 0) f[3 * 8 + x] = ctx.colorSecondary;
      if ((x + ctx.seed) % 3 === 1) f[4 * 8 + x] = ctx.colorAccent;
    }
  }
  return f;
}

// Body Overlay (Jacket)
export function makeJacketFront(ctx: SkinCtx): (Color | null)[] {
  const f: (Color | null)[] = new Array(8 * 12).fill(null);

  if (ctx.stage === ANCIENT_STAGE) {
    // Angel Breastplate: Pure white armor with gold chest cross
    for (let y = 0; y < 12; y++) {
      for (let x = 0; x < 8; x++) {
        if (x === 3 || x === 4 || y === 4 || y === 5) {
          f[y * 8 + x] = ctx.colorSecondary; // gold cross
        } else if (y >= 1 && y <= 10) {
          f[y * 8 + x] = ctx.colorPrimary; // white plates
        }
      }
    }
    return f;
  }

  if (ctx.element === 'Cyber') {
    // Cyber Harness / Neon Jacket: X harness lines
    for (let y = 1; y < 11; y++) {
      f[y * 8 + y % 8] = ctx.colorSecondary;
      f[y * 8 + (7 - y % 8)] = ctx.colorSecondary;
    }
  } else if (ctx.element === 'Void') {
    // Nebula Cape: starry sparkles in the center
    for (let y = 2; y < 10; y++) {
      f[y * 8 + 3] = ctx.colorSecondary;
      f[y * 8 + 4] = ctx.colorSecondary;
      if (y % 3 === 0) {
        f[y * 8 + 2] = ctx.colorAccent;
        f[y * 8 + 5] = ctx.colorAccent;
      }
    }
  } else if (ctx.element === 'Inferno') {
    // Lava Armor: glowing molten core
    for (let y = 3; y < 9; y++) {
      for (let x = 2; x < 6; x++) {
        f[y * 8 + x] = ctx.colorSecondary;
      }
    }
    f[5 * 8 + 3] = ctx.colorAccent;
    f[5 * 8 + 4] = ctx.colorAccent;
  } else if (ctx.element === 'Solana') {
    // Vine Wraps / Elven Cloak
    for (let y = 1; y < 11; y += 2) {
      f[y * 8 + 1] = ctx.colorSecondary;
      f[y * 8 + 6] = ctx.colorSecondary;
      f[(y + 1) * 8 + 2] = ctx.colorAccent;
      f[(y + 1) * 8 + 5] = ctx.colorAccent;
    }
  } else if (ctx.element === 'Glitch') {
    // Noise Blocks
    for (let i = 0; i < 20; i++) {
      const ry = Math.floor(ctx.rand() * 12);
      const rx = Math.floor(ctx.rand() * 8);
      f[ry * 8 + rx] = ctx.rand() > 0.5 ? ctx.colorSecondary : ctx.colorAccent;
    }
  }
  return f;
}
