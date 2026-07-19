'use client';

import { useCallback, useEffect, useState } from 'react';

/** Minimal surface of Phantom's injected provider that we rely on. */
export interface PhantomProvider {
  isPhantom?: boolean;
  publicKey: { toBase58(): string } | null;
  connect(opts?: { onlyIfTrusted?: boolean }): Promise<{ publicKey: { toBase58(): string } }>;
  disconnect(): Promise<void>;
  signTransaction(tx: unknown): Promise<unknown>;
  signAllTransactions(txs: unknown[]): Promise<unknown[]>;
  on(event: 'accountChanged' | 'connect' | 'disconnect', cb: (arg?: unknown) => void): void;
  off?(event: string, cb: (arg?: unknown) => void): void;
  removeListener?(event: string, cb: (arg?: unknown) => void): void;
}

export function getPhantomProvider(): PhantomProvider | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { phantom?: { solana?: PhantomProvider } };
  const p = w.phantom?.solana;
  return p?.isPhantom ? p : null;
}

export function usePhantom() {
  const [installed, setInstalled] = useState(false);
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    const provider = getPhantomProvider();
    if (!provider) return;
    setInstalled(true);
    if (provider.publicKey) setConnectedAddress(provider.publicKey.toBase58());

    const onAccountChanged = (arg?: unknown) => {
      const pk = arg as { toBase58(): string } | null | undefined;
      setConnectedAddress(pk ? pk.toBase58() : null);
    };
    const onDisconnect = () => setConnectedAddress(null);
    provider.on('accountChanged', onAccountChanged);
    provider.on('disconnect', onDisconnect);
    return () => {
      const off = provider.off ?? provider.removeListener;
      off?.call(provider, 'accountChanged', onAccountChanged);
      off?.call(provider, 'disconnect', onDisconnect);
    };
  }, []);

  const connect = useCallback(async () => {
    const provider = getPhantomProvider();
    if (!provider) return;
    setConnecting(true);
    try {
      const res = await provider.connect();
      setConnectedAddress(res.publicKey.toBase58());
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    await getPhantomProvider()?.disconnect();
    setConnectedAddress(null);
  }, []);

  return { installed, connectedAddress, connecting, connect, disconnect };
}
