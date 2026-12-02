import type { Locale } from './types';

/**
 * Parse a persisted language cookie value.
 * Returns null if the value is absent or unsupported.
 */
export function parseLangCookie(value?: string | null): Locale | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'ja' || normalized === 'jpn') return 'ja';
  if (normalized === 'en' || normalized === 'eng') return 'en';
  return null;
}

/**
 * Detect preferred locale ('ja' | 'en') from an HTTP Accept-Language header.
 * Honors quality values (`;q=...`) descending and preserves header order on ties.
 * Defaults to 'en' when no Japanese tag outranks English/other tags.
 */
export function detectLocaleFromAcceptLanguage(
  header?: string | null,
): Locale {
  if (!header) return 'en';

  const candidates = header
    .split(',')
    .map((part, index) => {
      const [rawTag, ...params] = part.trim().split(';');
      const tag = rawTag?.trim().toLowerCase() ?? '';
      let q = 1;
      for (const param of params) {
        const [k, v] = param.trim().split('=');
        if (k?.toLowerCase() === 'q' && v !== undefined) {
          const parsed = Number.parseFloat(v);
          q = Number.isFinite(parsed) ? parsed : 0;
        }
      }
      return { tag, q, index };
    })
    .filter((entry) => entry.tag.length > 0 && entry.q > 0)
    .sort((a, b) => (b.q !== a.q ? b.q - a.q : a.index - b.index));

  for (const { tag } of candidates) {
    const primary = tag.split('-')[0];
    if (primary === 'ja') return 'ja';
    if (primary === 'en') return 'en';
  }

  return 'en';
}

/**
 * Resolve effective locale with cookie override taking precedence over Accept-Language.
 */
export function resolveLocale(
  cookieValue?: string | null,
  acceptLanguage?: string | null,
): Locale {
  return parseLangCookie(cookieValue) ?? detectLocaleFromAcceptLanguage(acceptLanguage);
}
