export type RetroTheme = 'famicom' | 'gameboy';

export const RETRO_THEME_STORAGE_KEY = 'solavatar_retro_theme_v1';

export function parseRetroTheme(raw: string | null | undefined): RetroTheme {
  if (raw === 'gameboy') return 'gameboy';
  return 'famicom';
}
