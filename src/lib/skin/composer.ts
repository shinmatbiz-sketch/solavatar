import { fnv1a } from '../rng';
import type {
  SkinCatalogBundle,
  PackedSkinAsset,
  SkinRecipe,
} from './catalog/types';
import { V1_CATALOG } from './catalog/v1.generated';

export interface ComposeSkinInput {
  address: string;
  stage: number;
  element: string;
  className: string;
  targetSkinHex: string;
  palette: { primary: string; secondary: string; accent: string };
  catalog?: SkinCatalogBundle;
}

export interface ComposeSkinOutput {
  skinPixels: number[];
  recipe: SkinRecipe;
}

/**
 * Universal Base64 to Uint8Array decoder (works in browser, Node, and Web Workers without node:buffer).
 */
function base64ToUint8Array(b64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  const bin = atob(b64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

function parseHexRgba(hex: string): RgbaColor {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) || 0;
  const g = parseInt(h.slice(2, 4), 16) || 0;
  const b = parseInt(h.slice(4, 6), 16) || 0;
  const a = h.length >= 8 ? parseInt(h.slice(6, 8), 16) : 255;
  return { r, g, b, a };
}

/**
 * Rendezvous Hashing (HRW) selection for an asset slot.
 * Guarantees that adding or removing other assets does NOT disrupt addresses whose
 * winning asset remains in the catalog.
 */
export function selectAssetByHrw<T extends { id: string }>(
  address: string,
  slot: string,
  candidates: readonly T[],
): T {
  if (candidates.length === 0) {
    throw new Error(`Cannot select asset: candidates list for slot "${slot}" is empty`);
  }

  let bestCandidate = candidates[0];
  let highestScore = -1;

  for (const candidate of candidates) {
    const score = fnv1a(`${address}|${slot}|${candidate.id}`);
    if (
      score > highestScore ||
      (score === highestScore && candidate.id.localeCompare(bestCandidate.id) > 0)
    ) {
      highestScore = score;
      bestCandidate = candidate;
    }
  }

  return bestCandidate;
}

/**
 * Unpacks a PackedSkinAsset into full 64x64 RGBA Uint8Array and 512-byte skin mask.
 */
function unpackAsset(asset: PackedSkinAsset): {
  rgba: Uint8Array;
  skinMask: Uint8Array;
} {
  const indicesBytes = base64ToUint8Array(asset.indicesBase64);
  const skinMask = base64ToUint8Array(asset.skinMaskBase64);
  const rgba = new Uint8Array(64 * 64 * 4);

  const palRgba = asset.palette.map(parseHexRgba);

  for (let i = 0; i < 4096; i++) {
    const palIdx =
      asset.indexBytesPerPixel === 1
        ? indicesBytes[i]
        : indicesBytes[i * 2] | (indicesBytes[i * 2 + 1] << 8);

    const color = palRgba[palIdx] ?? { r: 0, g: 0, b: 0, a: 0 };
    const o = i * 4;
    rgba[o] = color.r;
    rgba[o + 1] = color.g;
    rgba[o + 2] = color.b;
    rgba[o + 3] = color.a;
  }

  return { rgba, skinMask };
}

// Copy rectangle from source RGBA to target RGBA (with optional mask condition)
function copyRect(
  src: Uint8Array,
  dst: Uint8Array,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
): void {
  for (let y = ry; y < ry + rh; y++) {
    for (let x = rx; x < rx + rw; x++) {
      const idx = (y * 64 + x) * 4;
      dst[idx] = src[idx];
      dst[idx + 1] = src[idx + 1];
      dst[idx + 2] = src[idx + 2];
      dst[idx + 3] = src[idx + 3];
    }
  }
}

function clearRect(
  dst: Uint8Array,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
): void {
  for (let y = ry; y < ry + rh; y++) {
    for (let x = rx; x < rx + rw; x++) {
      const idx = (y * 64 + x) * 4;
      dst[idx] = 0;
      dst[idx + 1] = 0;
      dst[idx + 2] = 0;
      dst[idx + 3] = 0;
    }
  }
}

/**
 * 5-Stage Deterministic Skin Composer
 */
export function composeSkinFromCatalog(
  input: ComposeSkinInput,
): ComposeSkinOutput {
  const { address, stage, element, targetSkinHex, palette } = input;
  const catalog = input.catalog ?? V1_CATALOG;
  const assets = catalog.assets;

  if (assets.length === 0) {
    throw new Error('Skin catalog has no available assets');
  }

  // 1. Stage-invariant candidates: all active assets in catalog (SPEC_SKIN_V2.md §3.1)
  // Ensures Head/Body/Legs HRW selection is 100% invariant across Stage 0..6
  const isAngel = element.startsWith('Angel');
  const activeAssets = assets.filter((a) => !a.deprecatedAt);
  const candidates = activeAssets.length > 0 ? activeAssets : assets;

  // 2. Select 2-part vs 3-part mode (30% 2-part, 70% 3-part)
  const isTwoPart = (fnv1a(`${address}|mode`) % 100) < 30;

  // HRW asset selection (seed contains ONLY address, not stage, so recipe is invariant across evolution)
  const headAsset = selectAssetByHrw(address, 'head', candidates);
  const bodyAsset = selectAssetByHrw(address, 'body', candidates);
  const legsAsset = isTwoPart
    ? bodyAsset
    : selectAssetByHrw(address, 'legs', candidates);

  // Unpack RGBA and skin masks
  const headData = unpackAsset(headAsset);
  const bodyData = unpackAsset(bodyAsset);
  const legsData = unpackAsset(legsAsset);

  // Combined output buffer
  const out = new Uint8Array(64 * 64 * 4);
  const combinedMask = new Uint8Array(512);

  // Merge bits from source mask into combinedMask for a rectangle
  function mergeMaskRect(srcMask: Uint8Array, rx: number, ry: number, rw: number, rh: number) {
    for (let y = ry; y < ry + rh; y++) {
      for (let x = rx; x < rx + rw; x++) {
        const i = y * 64 + x;
        const b = Math.floor(i / 8);
        const bit = i % 8;
        if ((srcMask[b] & (1 << bit)) !== 0) {
          combinedMask[b] |= 1 << bit;
        }
      }
    }
  }

  // A. HEAD: Head Base (0, 0, 32, 16) + Hat Overlay (32, 0, 32, 16)
  copyRect(headData.rgba, out, 0, 0, 64, 16);
  mergeMaskRect(headData.skinMask, 0, 0, 64, 16);

  // B. BODY:
  // Torso Base (16, 16, 24, 16) + Jacket Overlay (16, 32, 24, 16)
  copyRect(bodyData.rgba, out, 16, 16, 24, 16);
  copyRect(bodyData.rgba, out, 16, 32, 24, 16);
  mergeMaskRect(bodyData.skinMask, 16, 16, 24, 16);
  mergeMaskRect(bodyData.skinMask, 16, 32, 24, 16);

  // Right Arm Base (40, 16, 16, 16) + Right Sleeve (40, 32, 16, 16)
  copyRect(bodyData.rgba, out, 40, 16, 16, 16);
  copyRect(bodyData.rgba, out, 40, 32, 16, 16);
  mergeMaskRect(bodyData.skinMask, 40, 16, 16, 16);
  mergeMaskRect(bodyData.skinMask, 40, 32, 16, 16);

  // Left Arm Base (32, 48, 16, 16) + Left Sleeve (48, 48, 16, 16)
  copyRect(bodyData.rgba, out, 32, 48, 16, 16);
  copyRect(bodyData.rgba, out, 48, 48, 16, 16);
  mergeMaskRect(bodyData.skinMask, 32, 48, 16, 16);
  mergeMaskRect(bodyData.skinMask, 48, 48, 16, 16);

  // C. LEGS:
  // Right Leg Base (0, 16, 16, 16) + Right Pants (0, 32, 16, 16)
  copyRect(legsData.rgba, out, 0, 16, 16, 16);
  copyRect(legsData.rgba, out, 0, 32, 16, 16);
  mergeMaskRect(legsData.skinMask, 0, 16, 16, 16);
  mergeMaskRect(legsData.skinMask, 0, 32, 16, 16);

  // Left Leg Base (16, 48, 16, 16) + Left Pants (0, 48, 16, 16)
  copyRect(legsData.rgba, out, 16, 48, 16, 16);
  copyRect(legsData.rgba, out, 0, 48, 16, 16);
  mergeMaskRect(legsData.skinMask, 16, 48, 16, 16);
  mergeMaskRect(legsData.skinMask, 0, 48, 16, 16);

  // 3. STEP 1: Skin Tone Unification (with Delta-L luminance preservation per source slot)
  const targetCol = parseHexRgba(targetSkinHex);

  function getSkinLuminance(hex: string): number {
    const c = parseHexRgba(hex);
    return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
  }

  const headBaseLum = getSkinLuminance(headAsset.baseSkinHex);
  const bodyBaseLum = getSkinLuminance(bodyAsset.baseSkinHex);
  const legsBaseLum = getSkinLuminance(legsAsset.baseSkinHex);

  for (let i = 0; i < 4096; i++) {
    const b = Math.floor(i / 8);
    const bit = i % 8;
    if ((combinedMask[b] & (1 << bit)) !== 0) {
      const x = i % 64;
      const y = Math.floor(i / 64);

      // Determine which slot this skin pixel originated from
      let slotBaseLum = headBaseLum;
      if (y >= 16 && y < 48) {
        slotBaseLum = x < 16 ? legsBaseLum : bodyBaseLum;
      } else if (y >= 48) {
        slotBaseLum = x < 32 ? legsBaseLum : bodyBaseLum;
      }

      const idx = i * 4;
      const r = out[idx];
      const g = out[idx + 1];
      const bVal = out[idx + 2];
      const curLum = 0.299 * r + 0.587 * g + 0.114 * bVal;
      const deltaL = curLum - slotBaseLum;

      out[idx] = Math.min(255, Math.max(0, Math.round(targetCol.r + deltaL)));
      out[idx + 1] = Math.min(255, Math.max(0, Math.round(targetCol.g + deltaL)));
      out[idx + 2] = Math.min(255, Math.max(0, Math.round(targetCol.b + deltaL)));
      out[idx + 3] = 255;
    }
  }

  // 4. STEP 2: Element Accent Harmony (15% soft blend)
  const secCol = parseHexRgba(palette.secondary);
  for (let i = 0; i < 4096; i++) {
    const b = Math.floor(i / 8);
    const bit = i % 8;
    if ((combinedMask[b] & (1 << bit)) === 0) {
      const idx = i * 4;
      const a = out[idx + 3];
      if (a > 64) {
        // Apply 12% secondary tint to non-skin body/overlay pixels
        const r = out[idx];
        const g = out[idx + 1];
        const bVal = out[idx + 2];
        const maxVal = Math.max(r, g, bVal);
        const minVal = Math.min(r, g, bVal);
        const sat = maxVal === 0 ? 0 : (maxVal - minVal) / maxVal;

        // Apply only to moderately saturated or accent areas
        if (sat > 0.25) {
          out[idx] = Math.round(r * 0.85 + secCol.r * 0.15);
          out[idx + 1] = Math.round(g * 0.85 + secCol.g * 0.15);
          out[idx + 2] = Math.round(bVal * 0.85 + secCol.b * 0.15);
        }
      }
    }
  }

  // 4b. Bright & Fun Tone Boost: Floor Luminance Clamp & Vibrancy Lift
  for (let i = 0; i < 4096; i++) {
    const b = Math.floor(i / 8);
    const bit = i % 8;
    if ((combinedMask[b] & (1 << bit)) === 0) {
      const idx = i * 4;
      const a = out[idx + 3];
      if (a > 64) {
        const r = out[idx];
        const g = out[idx + 1];
        const bVal = out[idx + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * bVal;

        // Floor luminance clamp: lift dark shadow pixels to at least L=68
        const minFloor = 68;
        let nr = r;
        let ng = g;
        let nb = bVal;

        if (lum < minFloor) {
          const lift = minFloor - lum;
          nr = Math.min(255, Math.round(r + lift * 1.05));
          ng = Math.min(255, Math.round(g + lift * 1.05));
          nb = Math.min(255, Math.round(bVal + lift * 1.05));
        }

        // Vibrancy boost: +12% saturation boost away from grayscale
        const avg = (nr + ng + nb) / 3;
        nr = Math.min(255, Math.max(0, Math.round(avg + (nr - avg) * 1.12)));
        ng = Math.min(255, Math.max(0, Math.round(avg + (ng - avg) * 1.12)));
        nb = Math.min(255, Math.max(0, Math.round(avg + (nb - avg) * 1.12)));

        out[idx] = nr;
        out[idx + 1] = ng;
        out[idx + 2] = nb;
      }
    }
  }

  // 5. STEP 3: Base Layer Hole Filling (Ensure alpha = 255 in Base rects)
  const baseRects = [
    [0, 0, 32, 16], // Head base
    [16, 16, 24, 16], // Torso base
    [40, 16, 16, 16], // Right arm base
    [32, 48, 16, 16], // Left arm base
    [0, 16, 16, 16], // Right leg base
    [16, 48, 16, 16], // Left leg base
  ];
  for (const [rx, ry, rw, rh] of baseRects) {
    for (let y = ry; y < ry + rh; y++) {
      for (let x = rx; x < rx + rw; x++) {
        const idx = (y * 64 + x) * 4;
        if (out[idx + 3] === 0) {
          out[idx] = targetCol.r;
          out[idx + 1] = targetCol.g;
          out[idx + 2] = targetCol.b;
          out[idx + 3] = 255;
        }
      }
    }
  }

  // 6. STEP 4: Boundary Smoothing (AO on chin + Waist Belt)
  // Under-chin AO on Torso top row (y = 20, x in 20..27) - gentle 4% ambient shade
  for (let x = 20; x < 28; x++) {
    const idx = (20 * 64 + x) * 4;
    out[idx] = Math.round(out[idx] * 0.96);
    out[idx + 1] = Math.round(out[idx + 1] * 0.96);
    out[idx + 2] = Math.round(out[idx + 2] * 0.96);
  }

  // Waist-belt boundary smoothing (Torso bottom y=31 and Leg top y=20/y=52)
  function smoothWaistBoundary(tx: number, ty: number, lx: number, ly: number) {
    const tIdx = (ty * 64 + tx) * 4;
    const lIdx = (ly * 64 + lx) * 4;
    const tLum = 0.299 * out[tIdx] + 0.587 * out[tIdx + 1] + 0.114 * out[tIdx + 2];
    const lLum = 0.299 * out[lIdx] + 0.587 * out[lIdx + 1] + 0.114 * out[lIdx + 2];
    if (Math.abs(tLum - lLum) > 35) {
      out[lIdx] = Math.round(out[lIdx] * 0.85 + out[tIdx] * 0.15);
      out[lIdx + 1] = Math.round(out[lIdx + 1] * 0.7 + out[tIdx] * 0.3);
      out[lIdx + 2] = Math.round(out[lIdx + 2] * 0.85 + out[tIdx + 2] * 0.15);
    }
  }
  // Front waist: Torso front (20..27, 31) -> Right Leg front (4..7, 20) & Left Leg front (20..23, 52)
  for (let i = 0; i < 4; i++) {
    smoothWaistBoundary(20 + i, 31, 4 + i, 20);
    smoothWaistBoundary(24 + i, 31, 20 + i, 52);
  }
  // Back waist: Torso back (32..39, 31) -> Right Leg back (12..15, 20) & Left Leg back (28..31, 52)
  for (let i = 0; i < 4; i++) {
    smoothWaistBoundary(32 + i, 31, 12 + i, 20);
    smoothWaistBoundary(36 + i, 31, 28 + i, 52);
  }

  // 7. STEP 5: Phased Stage 0..6 Overlays Unlock
  // Stage 0: Clear ALL overlays
  if (stage === 0) {
    clearRect(out, 32, 0, 32, 16); // Hat
    clearRect(out, 16, 32, 24, 16); // Jacket
    clearRect(out, 40, 32, 16, 16); // Right Sleeve
    clearRect(out, 48, 48, 16, 16); // Left Sleeve
    clearRect(out, 0, 32, 16, 16); // Right Pants
    clearRect(out, 0, 48, 16, 16); // Left Pants
  } else {
    // Stage 1+: Hat face/hair only (clear top/back/sides if stage < 5)
    if (stage < 5) {
      // Clear Hat top (40, 0, 8, 8) and back (56, 8, 8, 8)
      clearRect(out, 40, 0, 8, 8);
      clearRect(out, 56, 8, 8, 8);
    }
    // Stage 2+: Limbs overlays (if stage < 2, clear sleeves and pants)
    if (stage < 2) {
      clearRect(out, 40, 32, 16, 16); // Right Sleeve
      clearRect(out, 48, 48, 16, 16); // Left Sleeve
      clearRect(out, 0, 32, 16, 16); // Right Pants
      clearRect(out, 0, 48, 16, 16); // Left Pants
    }
    // Stage 4+: Jacket overlay (if stage < 4, clear jacket)
    if (stage < 4) {
      clearRect(out, 16, 32, 24, 16);
    }
    // Stage 6: Ancient Angel Transformation
    if (stage >= 6 || isAngel) {
      // 1. Platinum / Gold Angel palette conversion on non-skin pixels (#ffffff / #fbbf24 / #fef08a)
      for (let i = 0; i < 4096; i++) {
        const b = Math.floor(i / 8);
        const bit = i % 8;
        if ((combinedMask[b] & (1 << bit)) === 0) {
          const idx = i * 4;
          if (out[idx + 3] > 0) {
            const r = out[idx];
            const g = out[idx + 1];
            const bVal = out[idx + 2];
            const lum = 0.299 * r + 0.587 * g + 0.114 * bVal;
            let tR = 255;
            let tG = 255;
            let tB = 255;
            if (lum >= 180) {
              tR = 255;
              tG = 255;
              tB = 255; // #ffffff platinum
            } else if (lum >= 120) {
              tR = 254;
              tG = 240;
              tB = 138; // #fef08a pale gold
            } else if (lum >= 60) {
              tR = 251;
              tG = 191;
              tB = 36; // #fbbf24 radiant gold
            } else {
              tR = 253;
              tG = 230;
              tB = 138; // #fde68a luminous champagne shadow
            }
            out[idx] = Math.round(r * 0.35 + tR * 0.65);
            out[idx + 1] = Math.round(g * 0.35 + tG * 0.65);
            out[idx + 2] = Math.round(bVal * 0.35 + tB * 0.65);
          }
        }
      }

      // 2. Golden cross on chest overlay (x: 23..24, y: 38..42)
      const goldCol = parseHexRgba('#fbbf24');
      for (let y = 38; y <= 42; y++) {
        const i1 = (y * 64 + 23) * 4;
        const i2 = (y * 64 + 24) * 4;
        out[i1] = goldCol.r;
        out[i1 + 1] = goldCol.g;
        out[i1 + 2] = goldCol.b;
        out[i1 + 3] = 255;
        out[i2] = goldCol.r;
        out[i2 + 1] = goldCol.g;
        out[i2 + 2] = goldCol.b;
        out[i2 + 3] = 255;
      }
      for (let x = 21; x <= 26; x++) {
        const i = (40 * 64 + x) * 4;
        out[i] = goldCol.r;
        out[i + 1] = goldCol.g;
        out[i + 2] = goldCol.b;
        out[i + 3] = 255;
      }
    }
  }

  // Final 64x64 RGBA output array
  const skinPixels: number[] = new Array(64 * 64 * 4);
  for (let i = 0; i < 64 * 64 * 4; i++) {
    skinPixels[i] = out[i];
  }

  const recipe: SkinRecipe = {
    catalogVersion: catalog.catalogVersion,
    mode: isTwoPart ? '2-part' : '3-part',
    head: { id: headAsset.id, slug: headAsset.slug, label: headAsset.label },
    body: { id: bodyAsset.id, slug: bodyAsset.slug, label: bodyAsset.label },
    legs: { id: legsAsset.id, slug: legsAsset.slug, label: legsAsset.label },
    targetSkinHex: targetSkinHex.slice(0, 7),
    stage,
    accentHex: palette.secondary,
  };

  return { skinPixels, recipe };
}
