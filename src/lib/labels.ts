import type { Rarity, StageName, WalletStats } from './types';

export const STAGE_LABELS: Record<StageName, string> = {
  novice: '初心者',
  expert: '専門家',
  master: '師範',
  hyper: '超越者',
  legend: '伝説',
  mythic: '神話',
  ancient: '古代神話',
};

export const RARITY_LABELS: Record<Rarity, string> = {
  common: 'コモン',
  rare: 'レア',
  epic: 'エピック',
  legend: 'レジェンド',
};

export const STAT_AXES: { key: keyof WalletStats; label: string; hint: string }[] = [
  { key: 'strength', label: 'ちから', hint: 'スワップ・DeFi操作' },
  { key: 'charm', label: 'みりょく', hint: 'NFTの売買・ミント' },
  { key: 'vitality', label: 'たいりょく', hint: 'ステーキング' },
  { key: 'wisdom', label: 'ちえ', hint: 'ウォレットの年齢' },
  { key: 'curiosity', label: 'こうきしん', hint: '触れたプログラムの多様性' },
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

export { STAGE_THRESHOLDS } from './scoring';

export function shortAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}
