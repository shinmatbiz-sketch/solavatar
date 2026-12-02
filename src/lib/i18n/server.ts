import { cookies, headers } from 'next/headers';
import { resolveLocale } from './detect';
import { LANG_COOKIE_NAME, type Locale } from './types';

/**
 * Resolve the request locale on the server from the `solavatar_lang` cookie
 * or the browser's `Accept-Language` header.
 */
export async function getServerLocale(): Promise<Locale> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const cookieVal = cookieStore.get(LANG_COOKIE_NAME)?.value;
  const acceptLang = headerStore.get('accept-language');
  return resolveLocale(cookieVal, acceptLang);
}
