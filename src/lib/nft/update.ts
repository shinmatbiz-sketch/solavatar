import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { publicKey, signerIdentity } from '@metaplex-foundation/umi';
import { base58 } from '@metaplex-foundation/umi/serializers';
import {
  fetchAsset,
  mplCore,
  update,
  updatePlugin,
} from '@metaplex-foundation/mpl-core';
import { createSignerFromWalletAdapter } from '@metaplex-foundation/umi-signer-wallet-adapters';
import type { WalletAdapter } from '@solana/wallet-adapter-base';
import type { PhantomProvider } from '@/components/wallet/usePhantom';
import type { NftMetadata } from './metadata';
import { appBaseUrl, SOLANA_RPC_URL } from './config';

export interface UpdateResult {
  signature: string;
  assetAddress: string;
  newName: string;
}

/**
 * Refresh an already-minted avatar NFT to the wallet's current stats:
 * updates on-chain name + uri (heals localhost URIs after deploy) and
 * replaces the Attributes plugin list. One Phantom signature.
 * The connected wallet must be the asset's update authority (= its minter).
 */
export async function updateAvatarNft(
  provider: PhantomProvider,
  address: string,
  assetAddress: string,
): Promise<UpdateResult> {
  const origin = appBaseUrl();
  const metadataUri = `${origin}/api/nft/${encodeURIComponent(address)}`;

  const res = await fetch(metadataUri, { cache: 'no-store' });
  if (!res.ok) throw new Error(`metadata fetch failed: ${res.status}`);
  const meta = (await res.json()) as NftMetadata;

  const umi = createUmi(SOLANA_RPC_URL).use(mplCore());
  umi.use(
    signerIdentity(
      createSignerFromWalletAdapter(provider as unknown as WalletAdapter),
    ),
  );

  const asset = await fetchAsset(umi, publicKey(assetAddress));

  const builder = update(umi, {
    asset,
    name: meta.name,
    uri: metadataUri,
  }).add(
    updatePlugin(umi, {
      asset: asset.publicKey,
      plugin: {
        type: 'Attributes',
        attributeList: meta.attributes.map((a) => ({
          key: String(a.trait_type),
          value: String(a.value),
        })),
      },
    }),
  );

  const result = await builder.sendAndConfirm(umi);

  return {
    signature: base58.deserialize(result.signature)[0],
    assetAddress,
    newName: meta.name,
  };
}
