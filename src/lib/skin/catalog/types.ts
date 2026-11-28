export type SkinLicense = 'original-solavatar' | 'cc0' | 'opt-in-commercial';
export type ArmModel = 'classic' | 'slim';
export type LuminanceBand = 'dark' | 'mid' | 'light';
export type SaturationBand = 'muted' | 'vivid' | 'neon';
export type SkinRarityTier = 'common' | 'rare' | 'epic' | 'legend';
export type SkinElementTag = 'Cyber' | 'Void' | 'Inferno' | 'Solana' | 'Glitch' | 'Angel';
export type SkinClassTag = 'Warrior' | 'Mage' | 'Hacker' | 'Ranger' | 'Cyborg';
export type SkinSlotName =
  | 'head'
  | 'torso'
  | 'arms'
  | 'legs'
  | 'hat'
  | 'jacket'
  | 'sleeves'
  | 'pants';

export interface SkinAssetMeta {
  id: string; // 正規化 64x64 RGBA の sha256 先頭 16 文字
  slug: string; // 例: 'cyber-blade'
  label: string; // 例: 'Cyber Blade'
  catalogVersion: number;
  license: SkinLicense;
  author: string;
  sourceFile: string;
  sha256: string;
  originalArmModel: ArmModel;
  normalizedArmModel: 'classic';
  slotsAvailable: SkinSlotName[];
  hasSkinMask: boolean;
  baseSkinHex: string;
  elements: SkinElementTag[];
  classes: SkinClassTag[];
  tags: string[];
  dominantColors: [string, string, string];
  luminanceBand: LuminanceBand;
  saturationBand: SaturationBand;
  minStage: number;
  rarityTier: SkinRarityTier;
  deprecatedAt?: string | null;
}

export interface PackedSkinAsset extends SkinAssetMeta {
  palette: string[]; // '#RRGGBBAA' 配列 (index 0 = '#00000000')
  indexBytesPerPixel: 1 | 2;
  indicesBase64: string;
  skinMaskBase64: string; // 4096bit = 512 bytes
}

export interface SkinCatalogBundle {
  catalogVersion: number;
  releasedAt: string;
  manifestSha256: string;
  assets: PackedSkinAsset[];
}

export interface SkinRecipePart {
  id: string;
  slug: string;
  label: string;
}

export interface SkinRecipe {
  catalogVersion: number;
  mode: '2-part' | '3-part';
  head: SkinRecipePart;
  body: SkinRecipePart;
  legs: SkinRecipePart;
  targetSkinHex: string;
  stage: number;
  accentHex: string;
}
