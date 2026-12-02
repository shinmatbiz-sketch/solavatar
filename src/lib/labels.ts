import type { StageName, WalletStats } from './types';
import type { Locale } from './i18n/types';

export const STAGE_LABELS: Record<StageName, string> = {
  novice: '初心者',
  expert: '専門家',
  master: '師範',
  hyper: '超越者',
  legend: '伝説',
  mythic: '神話',
  ancient: '古代神話',
};

export const STAGE_LABELS_EN: Record<StageName, string> = {
  novice: 'Novice',
  expert: 'Expert',
  master: 'Master',
  hyper: 'Hyper',
  legend: 'Legend',
  mythic: 'Mythic',
  ancient: 'Ancient',
};

export const RARITY_LABELS_EN: Record<string, string> = {
  コモン: 'Common',
  アンコモン: 'Uncommon',
  レア: 'Rare',
  エピック: 'Epic',
  レジェンダリー: 'Legendary',
  ミシック: 'Mythic',
};

export const STAT_AXES: { key: keyof WalletStats; label: string }[] = [
  { key: 'strength', label: 'ちから' },
  { key: 'charm', label: 'みりょく' },
  { key: 'vitality', label: 'たいりょく' },
  { key: 'wisdom', label: 'ちえ' },
  { key: 'curiosity', label: 'こうきしん' },
];

export const STAT_AXES_EN: { key: keyof WalletStats; label: string }[] = [
  { key: 'strength', label: 'Strength' },
  { key: 'charm', label: 'Charm' },
  { key: 'vitality', label: 'Vitality' },
  { key: 'wisdom', label: 'Wisdom' },
  { key: 'curiosity', label: 'Curiosity' },
];

export const TYPE_LABELS: Record<string, string> = {
  SWAP: 'スワップ',
  TRANSFER: '送金',
  NFT_SALE: 'NFT売買',
  NFT_MINT: 'NFTミント',
  NFT_LISTING: 'NFT出品',
  NFT_BID: 'NFT入札',
  STAKE_DELEGATE: 'ステーキング',
  TOKEN_MINT: 'トークン発行',
  COMPRESSED_NFT_MINT: '圧縮NFTミント',
  NFT_CANCEL_LISTING: 'NFT出品取消',
  BURN: 'バーン',
  CREATE: 'アカウント作成',
  UNKNOWN: 'その他',
};

export const TYPE_LABELS_EN: Record<string, string> = {
  SWAP: 'Swap',
  TRANSFER: 'Transfer',
  NFT_SALE: 'NFT Sale',
  NFT_MINT: 'NFT Mint',
  NFT_LISTING: 'NFT Listing',
  NFT_BID: 'NFT Bid',
  STAKE_DELEGATE: 'Staking',
  TOKEN_MINT: 'Token Mint',
  COMPRESSED_NFT_MINT: 'cNFT Mint',
  NFT_CANCEL_LISTING: 'Cancel Listing',
  BURN: 'Burn',
  CREATE: 'Create Account',
  UNKNOWN: 'Other',
};

export function getStageLabel(stage: StageName, locale: Locale): string {
  return locale === 'en' ? STAGE_LABELS_EN[stage] : STAGE_LABELS[stage];
}

export function getRarityLabel(rarity: string, locale: Locale): string {
  if (locale !== 'en') return rarity;
  return RARITY_LABELS_EN[rarity] ?? rarity;
}

export function getStatAxes(
  locale: Locale,
): { key: keyof WalletStats; label: string }[] {
  return locale === 'en' ? STAT_AXES_EN : STAT_AXES;
}

export function getTypeLabel(type: string, locale: Locale): string {
  if (locale === 'en') {
    return TYPE_LABELS_EN[type] ?? TYPE_LABELS_EN.UNKNOWN;
  }
  return TYPE_LABELS[type] ?? TYPE_LABELS.UNKNOWN;
}

export function shortAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}
