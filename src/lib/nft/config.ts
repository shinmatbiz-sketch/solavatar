/**
 * NFT minting configuration. Values prefixed NEXT_PUBLIC_ are exposed to the
 * browser (minting runs client-side). Never put HELIUS_API_KEY here.
 */

/** Solana RPC endpoint used by the client-side minter. Devnet by default. */
export const SOLANA_RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? 'https://api.devnet.solana.com';

/** Cluster tag for explorer links ('devnet' | 'mainnet-beta'). */
export const SOLANA_CLUSTER =
  process.env.NEXT_PUBLIC_SOLANA_CLUSTER ?? 'devnet';

/**
 * Public base URL embedded into the NFT's metadata URI.
 * On localhost mints the URI will point at localhost, which succeeds on-chain
 * but wallets/marketplaces cannot fetch it; set this to the deployed URL
 * (e.g. https://solavatar.vercel.app) to make images visible in Phantom.
 */
export function appBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ??
    (typeof window !== 'undefined' ? window.location.origin : '')
  );
}

export function explorerAddressUrl(address: string): string {
  return `https://explorer.solana.com/address/${address}?cluster=${SOLANA_CLUSTER}`;
}
