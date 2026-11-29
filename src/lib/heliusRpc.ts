export type HeliusCluster = 'mainnet-beta' | 'devnet';

const HELIUS_RPC_URLS: Record<HeliusCluster, string> = {
  'mainnet-beta': 'https://mainnet.helius-rpc.com',
  devnet: 'https://devnet.helius-rpc.com',
};
const FETCH_TIMEOUT_MS = 10_000;

/** JSON-RPC POST to Helius (mainnet by default). Throws on HTTP or RPC-level errors. */
export async function heliusRpc<T>(
  apiKey: string,
  method: string,
  params: unknown,
  opts: { errorPrefix: string; revalidate?: number; cluster?: HeliusCluster },
): Promise<T> {
  const baseUrl = HELIUS_RPC_URLS[opts.cluster ?? 'mainnet-beta'];
  const res = await fetch(`${baseUrl}/?api-key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 'solavatar', method, params }),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    ...(opts.revalidate !== undefined ? { next: { revalidate: opts.revalidate } } : {}),
  });
  if (!res.ok) throw new Error(`${opts.errorPrefix}: ${res.status}`);
  const json = await res.json();
  if (json.error)
    throw new Error(`${opts.errorPrefix}: ${json.error.message ?? 'unknown'}`);
  return json.result as T;
}
