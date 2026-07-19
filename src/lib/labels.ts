import type { StageName, WalletStats } from './types';

export const STAGE_LABELS: Record<StageName, string> = {
  novice: '初心者',
  expert: '専門家',
  master: '師範',
  hyper: '超越者',
  legend: '伝説',
  mythic: '神話',
  ancient: '古代神話',
};



export const STAT_AXES: { key: keyof WalletStats; label: string }[] = [
  { key: 'strength', label: 'ちから' },
  { key: 'charm', label: 'みりょく' },
  { key: 'vitality', label: 'たいりょく' },
  { key: 'wisdom', label: 'ちえ' },
  { key: 'curiosity', label: 'こうきしん' },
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



export function shortAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}
