import { describe, expect, it } from 'vitest';
import {
  detectLocaleFromAcceptLanguage,
  parseLangCookie,
  resolveLocale,
} from './detect';

describe('i18n locale detection', () => {
  it('parses valid language cookies and rejects unknown values', () => {
    expect(parseLangCookie('ja')).toBe('ja');
    expect(parseLangCookie('en')).toBe('en');
    expect(parseLangCookie('JPN')).toBe('ja');
    expect(parseLangCookie('eng')).toBe('en');
    expect(parseLangCookie('fr')).toBeNull();
    expect(parseLangCookie('')).toBeNull();
    expect(parseLangCookie(undefined)).toBeNull();
  });

  it('detects Japanese and English from Accept-Language headers with quality weights', () => {
    expect(detectLocaleFromAcceptLanguage('ja')).toBe('ja');
    expect(detectLocaleFromAcceptLanguage('ja-JP,ja;q=0.9,en-US;q=0.8,en;q=0.7')).toBe('ja');
    expect(detectLocaleFromAcceptLanguage('en-US,en;q=0.9,ja;q=0.8')).toBe('en');
    expect(detectLocaleFromAcceptLanguage('fr-FR;q=0.9,ja;q=0.8,en;q=0.5')).toBe('ja');
    expect(detectLocaleFromAcceptLanguage('fr-FR,de;q=0.9')).toBe('en');
    expect(detectLocaleFromAcceptLanguage('ja;q=0,en;q=0.5')).toBe('en');
    expect(detectLocaleFromAcceptLanguage(null)).toBe('en');
  });

  it('prioritizes explicit cookie over Accept-Language header', () => {
    expect(resolveLocale('en', 'ja-JP,ja;q=0.9')).toBe('en');
    expect(resolveLocale('ja', 'en-US,en;q=0.9')).toBe('ja');
    expect(resolveLocale(undefined, 'ja-JP,ja;q=0.9')).toBe('ja');
    expect(resolveLocale('invalid', 'en-US')).toBe('en');
  });
});
