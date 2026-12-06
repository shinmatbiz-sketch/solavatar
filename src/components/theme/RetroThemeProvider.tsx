'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  parseRetroTheme,
  RETRO_THEME_STORAGE_KEY,
  type RetroTheme,
} from './retroTheme';

interface RetroThemeContextValue {
  theme: RetroTheme;
  setTheme: (next: RetroTheme) => void;
}

const RetroThemeContext = createContext<RetroThemeContextValue>({
  theme: 'famicom',
  setTheme: () => {},
});

export function RetroThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<RetroTheme>('famicom');

  const applyDomTheme = useCallback((next: RetroTheme) => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.retroTheme = next;
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => {
      try {
        const stored = window.localStorage.getItem(RETRO_THEME_STORAGE_KEY);
        const parsed = parseRetroTheme(stored);
        setThemeState(parsed);
        applyDomTheme(parsed);
      } catch {
        applyDomTheme('famicom');
      }
    });
  }, [applyDomTheme]);

  const setTheme = useCallback(
    (next: RetroTheme) => {
      setThemeState(next);
      applyDomTheme(next);
      try {
        window.localStorage.setItem(RETRO_THEME_STORAGE_KEY, next);
      } catch {
        // Ignore private browsing quota errors
      }
    },
    [applyDomTheme],
  );

  return (
    <RetroThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </RetroThemeContext.Provider>
  );
}

export function useRetroTheme(): RetroThemeContextValue {
  return useContext(RetroThemeContext);
}
