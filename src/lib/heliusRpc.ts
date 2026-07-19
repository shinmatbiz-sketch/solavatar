const HELIUS_RPC = 'https://mainnet.helius-rpc.com';
const FETCH_TIMEOUT_MS = 10_000;

/** JSON-RPC POST to Helius mainnet. Throws on HTTP or RPC-level errors. */
export async function heliusRpc<T>(
  apiKey: string,
  method: string,
  params: unknown,
  opts: { errorPrefix: string; revalidate?: number },
): Promise<T> {
  const res = await fetch(`${HELIUS_RPC}/?api-key=${apiKey}`, {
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
