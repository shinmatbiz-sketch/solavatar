const JSON_HEADERS = { Accept: 'application/json' };
const FETCH_TIMEOUT_MS = 10_000;

/** USD→JPY rate via frankfurter.app (ECB, free). Null on failure. */
export async function fetchUsdJpy(): Promise<number | null> {
  try {
    const res = await fetch('https://api.frankfurter.app/latest?from=USD&to=JPY', {
      headers: JSON_HEADERS,
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.warn(`[fx] frankfurter.app ${res.status}`);
      return null;
    }
    const data = await res.json();
    const rate = data?.rates?.JPY;
    return typeof rate === 'number' ? rate : null;
  } catch (e) {
    console.warn('[fx] fetchUsdJpy failed:', e);
    return null;
  }
}
