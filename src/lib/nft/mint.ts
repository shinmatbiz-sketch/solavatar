import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { generateSigner, signerIdentity } from '@metaplex-foundation/umi';
import { base58 } from '@metaplex-foundation/umi/serializers';
import { create, mplCore } from '@metaplex-foundation/mpl-core';
import { createSignerFromWalletAdapter } from '@metaplex-foundation/umi-signer-wallet-adapters';
import type { WalletAdapter } from '@solana/wallet-adapter-base';
import type { PhantomProvider } from '@/components/wallet/usePhantom';
import type { NftMetadata } from './metadata';
import { appBaseUrl, SOLANA_RPC_URL, SOLANA_CLUSTER } from './config';

export interface MintResult {
  signature: string;
  assetAddress: string;
}

/**
 * Mint the avatar of `address` as a Metaplex Core asset on the configured
 * cluster. The connected Phantom wallet pays fees and becomes owner/update
 * authority. Must run in the browser (Phantom signs the transaction).
 */
export async function mintAvatarNft(
  provider: PhantomProvider,
  address: string,
): Promise<MintResult> {
  const origin = appBaseUrl();
  const metadataUri = `${origin}/api/nft/${encodeURIComponent(address)}`;

  // Fetch the same JSON the NFT will point at (single source of truth).
  const res = await fetch(metadataUri, { cache: 'no-store' });
  if (!res.ok) throw new Error(`metadata fetch failed: ${res.status}`);
  const meta = (await res.json()) as NftMetadata;

  // Phantom's provider is structurally compatible with the wallet-adapter
  // signing surface (publicKey + signTransaction/signAllTransactions).
  const umi = createUmi(SOLANA_RPC_URL).use(mplCore());
  umi.use(
    signerIdentity(
      createSignerFromWalletAdapter(provider as unknown as WalletAdapter),
    ),
  );

  // Preflight balance check: Ensure the wallet has enough SOL to pay for minting rent + fees (approx 0.005 SOL)
  const MIN_LAMPORTS = BigInt(5000000); // 0.005 SOL
  const balance = await umi.rpc.getBalance(umi.identity.publicKey);
  if (balance.basisPoints < MIN_LAMPORTS) {
    throw new Error(
      `ウォレットのSOL残高が不足しています（クラスタ: ${SOLANA_CLUSTER}）。` +
      `ミントには約0.005 SOL必要です。入金してから再試行してください。`
    );
  }

  const asset = generateSigner(umi);
  const result = await create(umi, {
    asset,
    name: meta.name,
    uri: metadataUri,
    plugins: [
      {
        type: 'Attributes',
        attributeList: meta.attributes.map((a) => ({
          key: String(a.trait_type),
          value: String(a.value),
        })),
      },
    ],
  }).sendAndConfirm(umi);

  return {
    signature: base58.deserialize(result.signature)[0],
    assetAddress: asset.publicKey.toString(),
  };
}
