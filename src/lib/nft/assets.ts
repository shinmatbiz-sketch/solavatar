import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { fetchAssetsByOwner, mplCore } from '@metaplex-foundation/mpl-core';
import { SOLANA_RPC_URL } from './config';

export interface OwnedAvatarAsset {
  assetAddress: string;
  name: string;
  uri: string;
}

/**
 * True when `uri` is a Solavatar metadata URI for `address`,
 * regardless of which origin (localhost or deployed URL) minted it.
 */
export function isAvatarAssetUri(uri: string, address: string): boolean {
  return uri.endsWith(`/api/nft/${encodeURIComponent(address)}`);
}

/**
 * Find the connected wallet's already-minted avatar NFT for `address`.
 * Uses mpl-core's GPA-based owner scan (no DAS needed). Client-side only.
 * Returns the first match or null.
 */
export async function findAvatarAsset(
  owner: string,
  address: string,
): Promise<OwnedAvatarAsset | null> {
  const umi = createUmi(SOLANA_RPC_URL).use(mplCore());
  const assets = await fetchAssetsByOwner(umi, owner, {
    skipDerivePlugins: true,
  });
  const hit = assets.find((a) => isAvatarAssetUri(a.uri, address));
  if (!hit) return null;
  return {
    assetAddress: hit.publicKey.toString(),
    name: hit.name,
    uri: hit.uri,
  };
}
