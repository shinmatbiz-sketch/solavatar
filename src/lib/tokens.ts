export interface TokenHolding {
  /** 'native' for SOL itself */
  mint: string;
  symbol: string;
  name: string;
  /** UI amount (balance / 10^decimals) */
  amount: number;
  priceUsd: number | null;
  valueUsd: number | null;
  logo: string | null;
  /** Percent change over the last 4 hours, null when unknown */
  change4hPct: number | null;
}

export const WRAPPED_SOL_MINT = 'So11111111111111111111111111111111111111112';

interface DasPriceInfo {
  price_per_token?: number;
  total_price?: number;
}

interface DasItem {
  interface: string;
  id: string;
  content?: {
    metadata?: { name?: string; symbol?: string };
    links?: { image?: string };
  };
  token_info?: {
    symbol?: string;
    balance?: number;
    decimals?: number;
    price_info?: DasPriceInfo;
  };
}

interface DasNativeBalance {
  lamports?: number;
  price_per_sol?: number;
  total_price?: number;
}

/** Normalize a DAS getAssetsByOwner result into fungible holdings, sorted by USD value desc. */
export function normalizeDasAssets(
  items: DasItem[],
  nativeBalance: DasNativeBalance | null,
): TokenHolding[] {
  const holdings: TokenHolding[] = [];

  if (nativeBalance?.lamports && nativeBalance.lamports > 0) {
    holdings.push({
      mint: 'native',
      symbol: 'SOL',
      name: 'Solana',
      amount: nativeBalance.lamports / 1e9,
      priceUsd: nativeBalance.price_per_sol ?? null,
      valueUsd: nativeBalance.total_price ?? null,
      logo: null,
      change4hPct: null,
    });
  }

  for (const item of items) {
    if (item.interface !== 'FungibleToken' && item.interface !== 'FungibleAsset')
      continue;
    const info = item.token_info;
    if (!info?.balance || info.balance <= 0) continue;
    const decimals = info.decimals ?? 0;
    holdings.push({
      mint: item.id,
      symbol: info.symbol ?? item.content?.metadata?.symbol ?? '?',
      name: item.content?.metadata?.name ?? info.symbol ?? item.id,
      amount: info.balance / 10 ** decimals,
      priceUsd: info.price_info?.price_per_token ?? null,
      valueUsd: info.price_info?.total_price ?? null,
      logo: item.content?.links?.image ?? null,
      change4hPct: null,
    });
  }

  return holdings.sort((a, b) => (b.valueUsd ?? -1) - (a.valueUsd ?? -1));
}

/** Fetch fungible token balances (incl. native SOL) via Helius DAS API. */
export async function fetchTokenHoldings(
  address: string,
  apiKey: string,
): Promise<TokenHolding[]> {
  const res = await fetch(`https://mainnet.helius-rpc.com/?api-key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 'solavatar',
      method: 'getAssetsByOwner',
      params: {
        ownerAddress: address,
        page: 1,
        limit: 200,
        options: {
          showFungible: true,
          showNativeBalance: true,
          showZeroBalance: false,
        },
      },
    }),
    next: { revalidate: 120 },
  });
  if (!res.ok) {
    throw new Error(`DAS API error: ${res.status}`);
  }
  const json = await res.json();
  if (json.error) {
    throw new Error(`DAS API error: ${json.error.message ?? 'unknown'}`);
  }
  return normalizeDasAssets(
    json.result?.items ?? [],
    json.result?.nativeBalance ?? null,
  );
}
