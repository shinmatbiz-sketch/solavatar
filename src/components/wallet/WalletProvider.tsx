'use client';

import { createContext, useContext } from 'react';
import { usePhantom } from './usePhantom';

type WalletContextValue = ReturnType<typeof usePhantom>;

const WalletContext = createContext<WalletContextValue | null>(null);

/**
 * Holds the single app-wide Phantom connection state. Rendered once in the
 * root layout so Navbar and MintButton observe the same instance.
 */
export function WalletProvider({ children }: { children: React.ReactNode }) {
  const wallet = usePhantom();
  return <WalletContext.Provider value={wallet}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within <WalletProvider>');
  return ctx;
}
