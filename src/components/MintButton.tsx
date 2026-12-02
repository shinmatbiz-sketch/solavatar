'use client';

import { useEffect, useState } from 'react';
import { getPhantomProvider } from './wallet/usePhantom';
import { useWallet } from './wallet/WalletProvider';
import { mintAvatarNft } from '@/lib/nft/mint';
import { updateAvatarNft } from '@/lib/nft/update';
import { findAvatarAsset, type OwnedAvatarAsset } from '@/lib/nft/assets';
import { explorerAddressUrl, SOLANA_CLUSTER } from '@/lib/nft/config';
import { useLanguage } from './i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';

interface Props {
  /** The wallet address whose avatar is shown on this page. */
  address: string;
  /** Demo pages cannot mint. */
  demoMode: boolean;
}

type Busy = 'idle' | 'minting' | 'updating';

export function MintButton({ address, demoMode }: Props) {
  const { locale } = useLanguage();
  const t = getMessages(locale).mint;
  const { connectedAddress } = useWallet();
  const [busy, setBusy] = useState<Busy>('idle');
  // Result of the lookup, tagged with the wallet/avatar pair it was made for.
  const [lookup, setLookup] = useState<{ key: string; asset: OwnedAvatarAsset | null } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isOwner = connectedAddress !== null && connectedAddress === address;
  const lookupKey = isOwner && connectedAddress !== null ? `${connectedAddress}/${address}` : null;

  // undefined = not checked yet, null = none minted, object = minted
  const owned: OwnedAvatarAsset | null | undefined =
    lookupKey !== null && lookup?.key === lookupKey ? lookup.asset : undefined;
  const checking = lookupKey !== null && owned === undefined;

  // When the owner connects, look up whether this avatar is already minted.
  useEffect(() => {
    if (lookupKey === null || connectedAddress === null) return;
    let cancelled = false;
    findAvatarAsset(connectedAddress, address)
      .then((a) => {
        if (!cancelled) setLookup({ key: lookupKey, asset: a });
      })
      .catch(() => {
        if (!cancelled) setLookup({ key: lookupKey, asset: null }); // scan failure -> allow minting
      });
    return () => {
      cancelled = true;
    };
  }, [lookupKey, connectedAddress, address]);

  if (demoMode) return null;

  const handleMint = async () => {
    const provider = getPhantomProvider();
    if (!provider) return;
    setBusy('minting');
    setError(null);
    setMessage(null);
    try {
      const r = await mintAvatarNft(provider, address);
      if (lookupKey !== null) {
        setLookup({ key: lookupKey, asset: { assetAddress: r.assetAddress, name: '', uri: '' } });
      }
      setMessage(t.mintDone);
    } catch (e) {
      setError(formatError(e));
    } finally {
      setBusy('idle');
    }
  };

  const handleUpdate = async () => {
    const provider = getPhantomProvider();
    if (!provider || !owned) return;
    setBusy('updating');
    setError(null);
    setMessage(null);
    try {
      const r = await updateAvatarNft(provider, address, owned.assetAddress);
      setMessage(t.updateDone(r.newName));
    } catch (e) {
      setError(formatError(e));
    } finally {
      setBusy('idle');
    }
  };

  const formatError = (error: unknown): string => {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('no record of a prior credit')) {
      return t.errNoBalance(SOLANA_CLUSTER);
    }
    if (msg.includes('User rejected')) {
      return t.errRejected;
    }
    if (msg.includes('blockhash')) {
      return t.errTimeout;
    }
    return msg;
  };

  return (
    <div className="pixel-glass-card p-5 flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <span className="text-[10px] text-muted uppercase tracking-widest font-arcade">
          {t.cardHeader} / {SOLANA_CLUSTER}
        </span>
        {SOLANA_CLUSTER === 'mainnet-beta' && (
          <p className="text-[10px] text-amber border border-amber/20 bg-amber/5 px-2 py-1 leading-4">
            {t.mainnetWarning}
          </p>
        )}
      </div>

      {connectedAddress === null && (
        <p className="text-xs text-muted leading-5">
          {t.connectNotice}
        </p>
      )}

      {connectedAddress !== null && (
        <div className="flex flex-col gap-3">
          {!isOwner && (
            <p className="text-xs text-amber">
              {t.anotherWallet}
            </p>
          )}

          {isOwner && checking && (
            <p className="text-xs text-muted">{t.checking}</p>
          )}

          {isOwner && !checking && owned === null && (
            <button type="button" onClick={handleMint} disabled={busy !== 'idle'} className="pixel-btn px-5 py-2 text-xs self-start">
              {busy === 'minting' ? t.mintWorking : t.mintCta}
            </button>
          )}

          {isOwner && !checking && owned != null && (
            <div className="flex flex-col gap-2">
              <p className="text-xs text-muted">
                {t.alreadyMinted}{' '}
                <a href={explorerAddressUrl(owned.assetAddress)} target="_blank" rel="noreferrer" className="text-accent underline">
                  {t.viewOnExplorer}
                </a>
              </p>
              <button type="button" onClick={handleUpdate} disabled={busy !== 'idle'} className="pixel-btn px-5 py-2 text-xs self-start">
                {busy === 'updating' ? t.updateWorking : t.updateCta}
              </button>
            </div>
          )}

          {message && <p className="text-xs text-accent">{message}</p>}
          {error && <p className="text-xs text-danger break-all">{t.failPrefix} {error}</p>}
        </div>
      )}
    </div>
  );
}
