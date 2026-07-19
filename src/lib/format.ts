/** Compact display for token amounts. */
export function formatAmount(n: number): string {
  if (n >= 1_000_000)
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 2,
    }).format(n);
  if (n >= 1000)
    return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (n >= 1)
    return n.toLocaleString('en-US', { maximumFractionDigits: 4 });
  return n.toLocaleString('en-US', { maximumSignificantDigits: 4 });
}

/**
 * Fiat display for a USD value: JPY when a rate is available, USD otherwise.
 * Keeps significant digits for sub-unit prices (meme-coin unit prices).
 */
export function formatValue(
  valueUsd: number | null,
  usdJpy: number | null,
): string {
  if (valueUsd === null) return '—';
  if (usdJpy === null) {
    if (valueUsd > 0 && valueUsd < 1)
      return `$${valueUsd.toLocaleString('en-US', { maximumSignificantDigits: 3 })}`;
    return `$${valueUsd.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  const jpy = valueUsd * usdJpy;
  if (jpy > 0 && jpy < 1)
    return `¥${jpy.toLocaleString('ja-JP', { maximumSignificantDigits: 3 })}`;
  return `¥${jpy.toLocaleString('ja-JP', {
    maximumFractionDigits: jpy >= 1000 ? 0 : jpy >= 100 ? 1 : 2,
  })}`;
}
