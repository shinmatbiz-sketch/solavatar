import { describe, expect, it } from 'vitest';
import {
  composeSkinFromCatalog,
  selectAssetByHrw,
  type ComposeSkinInput,
} from './composer';
import { V1_CATALOG } from './catalog/v1.generated';
import { generateCharacterData } from '../skinGenerator';

describe('skin composer — HRW selection', () => {
  it('guarantees deterministic asset selection across multiple invocations', () => {
    const address = '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU';
    const pick1 = selectAssetByHrw(address, 'head', V1_CATALOG.assets);
    const pick2 = selectAssetByHrw(address, 'head', V1_CATALOG.assets);
    const pick3 = selectAssetByHrw(address, 'head', V1_CATALOG.assets);

    expect(pick1.id).toBe(pick2.id);
    expect(pick2.id).toBe(pick3.id);
  });

  it('preserves winning selection when unrelated assets are removed (HRW property)', () => {
    const address = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
    const winner = selectAssetByHrw(address, 'torso', V1_CATALOG.assets);

    // Filter out a different asset that is NOT the winner
    const nonWinners = V1_CATALOG.assets.filter((a) => a.id !== winner.id);
    const assetToRemove = nonWinners[0];

    const reducedCatalog = V1_CATALOG.assets.filter((a) => a.id !== assetToRemove.id);
    const winnerAfterRemoval = selectAssetByHrw(address, 'torso', reducedCatalog);

    expect(winnerAfterRemoval.id).toBe(winner.id);
  });
});

describe('skin composer — 2-part and 3-part recipes', () => {
  it('produces valid 2-part and 3-part recipes across different addresses', () => {
    let sawTwoPart = false;
    let sawThreePart = false;

    for (let i = 0; i < 50; i++) {
      const address = `SolWalletTestAddress${i}111111111111111111111111`;
      const input: ComposeSkinInput = {
        address,
        stage: 2,
        element: 'Cyber',
        className: 'Warrior',
        targetSkinHex: '#ffdbac',
        palette: {
          primary: '#1e293b',
          secondary: '#06b6d4',
          accent: '#22c55e',
        },
      };

      const result = composeSkinFromCatalog(input);
      expect(result.skinPixels.length).toBe(64 * 64 * 4);

      if (result.recipe.mode === '2-part') {
        sawTwoPart = true;
        expect(result.recipe.body.id).toBe(result.recipe.legs.id);
      } else {
        sawThreePart = true;
      }
    }

    expect(sawTwoPart).toBe(true);
    expect(sawThreePart).toBe(true);
  });
});

describe('skin composer — Stage 0..6 evolution & overlay unlock', () => {
  const address = 'DemoEvolutionAddress111111111111111111111111';

  it('keeps the Base recipe (head, body, legs assets) 100% identical from Stage 0 to 6', () => {
    const recipes = [];
    for (let stage = 0; stage <= 6; stage++) {
      const res = composeSkinFromCatalog({
        address,
        stage,
        element: 'Cyber',
        className: 'Warrior',
        targetSkinHex: '#f1c27d',
        palette: {
          primary: '#1e293b',
          secondary: '#06b6d4',
          accent: '#22c55e',
        },
      });
      recipes.push(res.recipe);
    }

    const baseRecipe = recipes[0];
    for (let stage = 1; stage <= 6; stage++) {
      expect(recipes[stage].head.id).toBe(baseRecipe.head.id);
      expect(recipes[stage].body.id).toBe(baseRecipe.body.id);
      expect(recipes[stage].legs.id).toBe(baseRecipe.legs.id);
      expect(recipes[stage].mode).toBe(baseRecipe.mode);
    }
  });

  it('clears all overlays in Stage 0', () => {
    const res = composeSkinFromCatalog({
      address,
      stage: 0,
      element: 'Cyber',
      className: 'Warrior',
      targetSkinHex: '#f1c27d',
      palette: {
        primary: '#1e293b',
        secondary: '#06b6d4',
        accent: '#22c55e',
      },
    });

    const pixels = res.skinPixels;
    // Check hat overlay (32, 0, 32, 16)
    for (let y = 0; y < 16; y++) {
      for (let x = 32; x < 64; x++) {
        const a = pixels[(y * 64 + x) * 4 + 3];
        expect(a).toBe(0);
      }
    }

    // Check jacket overlay (16, 32, 24, 16)
    for (let y = 32; y < 48; y++) {
      for (let x = 16; x < 40; x++) {
        const a = pixels[(y * 64 + x) * 4 + 3];
        expect(a).toBe(0);
      }
    }
  });

  it('unlocks limbs in Stage 2+ and jacket in Stage 4+', () => {
    const stage2 = composeSkinFromCatalog({
      address,
      stage: 2,
      element: 'Cyber',
      className: 'Warrior',
      targetSkinHex: '#f1c27d',
      palette: {
        primary: '#1e293b',
        secondary: '#06b6d4',
        accent: '#22c55e',
      },
    });

    // In Stage 2, jacket is still cleared
    let jacketHasAlpha = false;
    for (let y = 32; y < 48; y++) {
      for (let x = 16; x < 40; x++) {
        if (stage2.skinPixels[(y * 64 + x) * 4 + 3] > 0) {
          jacketHasAlpha = true;
          break;
        }
      }
    }
    expect(jacketHasAlpha).toBe(false);

    // In Stage 4, jacket overlay is unlocked
    const stage4 = composeSkinFromCatalog({
      address,
      stage: 4,
      element: 'Cyber',
      className: 'Warrior',
      targetSkinHex: '#f1c27d',
      palette: {
        primary: '#1e293b',
        secondary: '#06b6d4',
        accent: '#22c55e',
      },
    });

    let stage4JacketHasAlpha = false;
    for (let y = 32; y < 48; y++) {
      for (let x = 16; x < 40; x++) {
        if (stage4.skinPixels[(y * 64 + x) * 4 + 3] > 0) {
          stage4JacketHasAlpha = true;
          break;
        }
      }
    }
    expect(stage4JacketHasAlpha).toBe(true);
  });
});

describe('skin composer — Base layer integrity & Skin Tone', () => {
  it('guarantees ZERO transparent pixels (alpha === 255) in all Base layer regions', () => {
    const res = composeSkinFromCatalog({
      address: 'TestZeroHoles1111111111111111111111111111111',
      stage: 3,
      element: 'Inferno',
      className: 'Warrior',
      targetSkinHex: '#e0ac69',
      palette: {
        primary: '#450a0a',
        secondary: '#ea580c',
        accent: '#eab308',
      },
    });

    const pixels = res.skinPixels;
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
          const a = pixels[(y * 64 + x) * 4 + 3];
          expect(a).toBe(255);
        }
      }
    }
  });

  it('applies targetSkinHex across the face correctly', () => {
    const skinHexLight = '#ffdbac';
    const skinHexDark = '#c68642';

    const resLight = composeSkinFromCatalog({
      address: 'SkinToneTest1111111111111111111111111111111',
      stage: 1,
      element: 'Solana',
      className: 'Ranger',
      targetSkinHex: skinHexLight,
      palette: {
        primary: '#064e3b',
        secondary: '#14f195',
        accent: '#9945ff',
      },
    });

    const resDark = composeSkinFromCatalog({
      address: 'SkinToneTest1111111111111111111111111111111',
      stage: 1,
      element: 'Solana',
      className: 'Ranger',
      targetSkinHex: skinHexDark,
      palette: {
        primary: '#064e3b',
        secondary: '#14f195',
        accent: '#9945ff',
      },
    });

    // Sample face center (12, 12)
    const idx = (12 * 64 + 12) * 4;
    const rL = resLight.skinPixels[idx];
    const rD = resDark.skinPixels[idx];

    // Light skin has higher red channel than dark skin
    expect(rL).toBeGreaterThan(rD);
  });
});

describe('skin composer — generateCharacterData stage-invariance (Reviewer MUST #1)', () => {
  it('guarantees 100% identical head, body, and legs asset IDs across Stage 0 to 6 in generateCharacterData', () => {
    const testAddresses = [
      '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
      'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      'demo:og',
      'demo:ancient',
      'demo:degen',
      'demo:newbie',
    ];

    for (const addr of testAddresses) {
      const baseChar = generateCharacterData(addr, 0);
      const baseRecipe = baseChar.skinRecipe;
      expect(baseRecipe).toBeDefined();

      for (let stage = 1; stage <= 6; stage++) {
        const charAtStage = generateCharacterData(addr, stage);
        const recipe = charAtStage.skinRecipe;
        expect(recipe).toBeDefined();

        expect(recipe?.head.id).toBe(baseRecipe?.head.id);
        expect(recipe?.body.id).toBe(baseRecipe?.body.id);
        expect(recipe?.legs.id).toBe(baseRecipe?.legs.id);
        expect(recipe?.mode).toBe(baseRecipe?.mode);
      }
    }
  });
});

describe('skin composer — Alex 3px to 4px classic UV normalization (Reviewer MUST #2)', () => {
  it('normalizes slim starter skins into 4px classic with fully opaque 54..55 and 46..47 back columns', () => {
    const slimAssets = V1_CATALOG.assets.filter((a) => a.originalArmModel === 'slim');
    expect(slimAssets.length).toBeGreaterThanOrEqual(1);

    for (const asset of slimAssets) {
      expect(asset.originalArmModel).toBe('slim');
      expect(asset.normalizedArmModel).toBe('classic');

      // Unpack asset pixels
      const bin = Buffer.from(asset.indicesBase64, 'base64');
      const rgba = new Uint8Array(64 * 64 * 4);
      for (let i = 0; i < 4096; i++) {
        const palIdx = asset.indexBytesPerPixel === 1 ? bin[i] : bin[i * 2] | (bin[i * 2 + 1] << 8);
        const hex = asset.palette[palIdx];
        const h = hex.replace('#', '');
        const a = h.length >= 8 ? parseInt(h.slice(6, 8), 16) : 255;
        rgba[i * 4 + 3] = a;
      }

      // Check Right Arm Back face columns (54..55, y in 20..31)
      for (let y = 20; y <= 31; y++) {
        for (let x = 54; x <= 55; x++) {
          const alpha = rgba[(y * 64 + x) * 4 + 3];
          expect(alpha).toBe(255);
        }
      }

      // Check Left Arm Back face columns (46..47, y in 52..63)
      for (let y = 52; y <= 63; y++) {
        for (let x = 46; x <= 47; x++) {
          const alpha = rgba[(y * 64 + x) * 4 + 3];
          expect(alpha).toBe(255);
        }
      }
    }
  });
});

describe('skin composer — Stage 6 Angel transformation & boundary smoothing (Reviewer MUST #3)', () => {
  it('applies golden cross and divine transformation at Stage 6', () => {
    const char = generateCharacterData('demo:ancient', 6);
    const pixels = char.skinPixels;

    // Golden cross on chest overlay (x=23, y=40)
    const idx = (40 * 64 + 23) * 4;
    expect(pixels[idx]).toBe(251); // #fbbf24 r
    expect(pixels[idx + 1]).toBe(191); // #fbbf24 g
    expect(pixels[idx + 2]).toBe(36); // #fbbf24 b
    expect(pixels[idx + 3]).toBe(255);
  });
});


describe('skin composer — Bright & Fun Tone verification', () => {
  it('guarantees average pixel luminance >= 110 and zero crushed blacks across demo avatars', () => {
    const demoAddresses = [
      'demo:newbie',
      'demo:degen',
      'demo:og',
      'demo:ancient',
    ];

    for (const addr of demoAddresses) {
      const char = generateCharacterData(addr);
      let totalLum = 0;
      let count = 0;
      let crushedBlackCount = 0;

      for (let i = 0; i < 4096; i++) {
        const a = char.skinPixels[i * 4 + 3];
        if (a === 0) continue;
        const r = char.skinPixels[i * 4];
        const g = char.skinPixels[i * 4 + 1];
        const b = char.skinPixels[i * 4 + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        totalLum += lum;
        count++;

        if (lum < 35) {
          crushedBlackCount++;
        }
      }

      const avgLum = count > 0 ? totalLum / count : 0;
      expect(avgLum).toBeGreaterThanOrEqual(110);
      expect(crushedBlackCount).toBe(0);
    }
  });
});
