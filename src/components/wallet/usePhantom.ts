'use client';

import { useCallback, useState, useSyncExternalStore } from 'react';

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

/**
 * The injected provider is an external system, so its state lives outside React
 * and is read through `useSyncExternalStore`.
 */
const listeners = new Set<() => void>();
let subscribedProvider: PhantomProvider | null = null;
let currentAddress: string | null = null;

function notify() {
  for (const listener of listeners) listener();
}

function setCurrentAddress(next: string | null) {
  if (currentAddress === next) return;
  currentAddress = next;
  notify();
}

const onAccountChanged = (arg?: unknown) => {
  const pk = arg as { toBase58(): string } | null | undefined;
  setCurrentAddress(pk ? pk.toBase58() : null);
};
const onDisconnect = () => setCurrentAddress(null);

function subscribePhantom(listener: () => void): () => void {
  listeners.add(listener);
  const provider = getPhantomProvider();
  if (provider && subscribedProvider === null) {
    subscribedProvider = provider;
    currentAddress = provider.publicKey ? provider.publicKey.toBase58() : null;
    provider.on('accountChanged', onAccountChanged);
    provider.on('disconnect', onDisconnect);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && subscribedProvider) {
      const off = subscribedProvider.off ?? subscribedProvider.removeListener;
      off?.call(subscribedProvider, 'accountChanged', onAccountChanged);
      off?.call(subscribedProvider, 'disconnect', onDisconnect);
      subscribedProvider = null;
    }
  };
}

const getInstalledSnapshot = () => getPhantomProvider() !== null;
const getAddressSnapshot = () => currentAddress;
// The provider only exists in the browser, so the server never sees a wallet.
const getInstalledServerSnapshot = () => false;
const getAddressServerSnapshot = (): string | null => null;

export function usePhantom() {
  const installed = useSyncExternalStore(
    subscribePhantom,
    getInstalledSnapshot,
    getInstalledServerSnapshot,
  );
  const connectedAddress = useSyncExternalStore(
    subscribePhantom,
    getAddressSnapshot,
    getAddressServerSnapshot,
  );
  const [connecting, setConnecting] = useState(false);

  const connect = useCallback(async () => {
    const provider = getPhantomProvider();
    if (!provider) return;
    setConnecting(true);
    try {
      const res = await provider.connect();
      setCurrentAddress(res.publicKey.toBase58());
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    await getPhantomProvider()?.disconnect();
    setCurrentAddress(null);
  }, []);

  return { installed, connectedAddress, connecting, connect, disconnect };
}
