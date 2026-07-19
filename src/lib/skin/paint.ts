/**
 * Low-level pixel/color primitives for the Minecraft skin generator.
 * All randomness is injected via a `rand` argument, so moving these out of
 * skinGenerator.ts does not change the RNG consumption order.
 */

export interface Color {
  r: number;
  g: number;
  b: number;
  a: number;
}

// Convert Hex to Color
export function hexToColor(hex: string, alpha = 255): Color {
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
export function applyNoise(c: Color, rand: () => number, amount = 12): Color {
  if (c.a === 0) return c;
  const noise = Math.floor((rand() - 0.5) * amount);
  return {
    r: Math.max(0, Math.min(255, c.r + noise)),
    g: Math.max(0, Math.min(255, c.g + noise)),
    b: Math.max(0, Math.min(255, c.b + noise)),
    a: c.a,
  };
}

// Skin painting helpers
export function setPixel(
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
export function drawSkinBox(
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
