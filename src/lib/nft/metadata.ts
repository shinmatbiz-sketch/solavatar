import { generateCharacterData } from '../skinGenerator';
import { STAGE_LABELS } from '../labels';
import type { WalletReport } from '../report';

export interface NftAttribute {
  trait_type: string;
  value: string | number;
}

export interface NftMetadata {
  name: string;
  symbol: string;
  description: string;
  image: string;
  external_url: string;
  attributes: NftAttribute[];
}

/**
 * Build standard off-chain NFT metadata for a wallet avatar.
 * Deterministic for a given report + origin (image/URLs are origin-relative).
 */
export function buildNftMetadata(report: WalletReport, origin: string): NftMetadata {
  const { address, stats } = report;
  const charData = generateCharacterData(address, stats.stage);
  return {
    name: charData.name,
    symbol: 'SOLAV',
    description:
      `Solavatar — Solanaウォレット ${address} のオンチェーン活動から生まれたピクセルアバター。` +
      `ステージ: ${STAGE_LABELS[stats.stageName]} / レア度: ${stats.rarityLabel}`,
    image: `${origin}/api/nft/${encodeURIComponent(address)}/image`,
    external_url: `${origin}/w/${encodeURIComponent(address)}`,
    attributes: [
      { trait_type: 'Level', value: stats.level },
      { trait_type: 'Stage', value: stats.stageName },
      { trait_type: 'Rarity', value: stats.rarity },
      { trait_type: 'Class', value: charData.className },
      { trait_type: 'Element', value: charData.element },
      { trait_type: 'STR', value: stats.strength },
      { trait_type: 'CHA', value: stats.charm },
      { trait_type: 'VIT', value: stats.vitality },
      { trait_type: 'WIS', value: stats.wisdom },
      { trait_type: 'CUR', value: stats.curiosity },
    ],
  };
}
