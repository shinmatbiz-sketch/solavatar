'use client';

import { useEffect, useState } from 'react';
import { usePhantom, getPhantomProvider } from './wallet/usePhantom';
import { mintAvatarNft } from '@/lib/nft/mint';
import { updateAvatarNft } from '@/lib/nft/update';
import { findAvatarAsset, type OwnedAvatarAsset } from '@/lib/nft/assets';
import { explorerAddressUrl, SOLANA_CLUSTER } from '@/lib/nft/config';
import { shortAddress } from '@/lib/labels';

interface Props {
  /** The wallet address whose avatar is shown on this page. */
  address: string;
  /** Demo pages cannot mint. */
  demoMode: boolean;
}

type Busy = 'idle' | 'checking' | 'minting' | 'updating';

export function MintButton({ address, demoMode }: Props) {
  const { installed, connectedAddress, connecting, connect, disconnect } = usePhantom();
  const [busy, setBusy] = useState<Busy>('idle');
  // undefined = not checked yet, null = none minted, object = minted
  const [owned, setOwned] = useState<OwnedAvatarAsset | null | undefined>(undefined);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isOwner = connectedAddress !== null && connectedAddress === address;

  // When the owner connects, look up whether this avatar is already minted.
  useEffect(() => {
    if (!isOwner || connectedAddress === null) {
      setOwned(undefined);
      return;
    }
    let cancelled = false;
    setBusy('checking');
    findAvatarAsset(connectedAddress, address)
      .then((a) => {
        if (!cancelled) setOwned(a);
      })
      .catch(() => {
        if (!cancelled) setOwned(null); // scan failure -> allow minting
      })
      .finally(() => {
        if (!cancelled) setBusy('idle');
      });
    return () => {
      cancelled = true;
    };
  }, [isOwner, connectedAddress, address]);

  if (demoMode) return null;

  const handleMint = async () => {
    const provider = getPhantomProvider();
    if (!provider) return;
    setBusy('minting');
    setError(null);
    setMessage(null);
    try {
      const r = await mintAvatarNft(provider, address);
      setOwned({ assetAddress: r.assetAddress, name: '', uri: '' });
      setMessage(`✅ ミント完了！`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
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
      setMessage(`✅ 更新完了！（${r.newName}）`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy('idle');
    }
  };

  return (
    <div className="pixel-glass-card p-5 flex flex-col gap-3">
      <span className="text-[10px] text-muted uppercase tracking-widest">
        MINT AS NFT — Metaplex Core / {SOLANA_CLUSTER}
      </span>

      {!installed && (
        <p className="text-xs text-muted">
          Phantomウォレットが見つかりません。{' '}
          <a href="https://phantom.com/download" target="_blank" rel="noreferrer" className="text-accent hover:underline">
            インストールはこちら
          </a>
        </p>
      )}

      {installed && connectedAddress === null && (
        <button type="button" onClick={() => connect()} disabled={connecting} className="pixel-btn px-5 py-2 text-xs self-start">
          {connecting ? '接続中…' : '👻 Phantomを接続'}
        </button>
      )}

      {installed && connectedAddress !== null && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 text-xs text-muted">
            <span>接続中: {shortAddress(connectedAddress)}</span>
            <button type="button" onClick={() => disconnect()} className="pixel-btn pixel-btn--ghost px-3 py-1 text-[10px]">
              切断
            </button>
          </div>

          {!isOwner && (
            <p className="text-xs text-amber">
              このアバターの持ち主のウォレットを接続するとミントできます（自分のアバターのみミント可能）。
            </p>
          )}

          {isOwner && busy === 'checking' && (
            <p className="text-xs text-muted">ミント状況を確認中…</p>
          )}

          {isOwner && busy !== 'checking' && owned === null && (
            <button type="button" onClick={handleMint} disabled={busy !== 'idle'} className="pixel-btn px-5 py-2 text-xs self-start">
              {busy === 'minting' ? '⏳ ミント中…（Phantomで承認してください）' : '⚡ このアバターをNFTにミント'}
            </button>
          )}

          {isOwner && busy !== 'checking' && owned != null && (
            <div className="flex flex-col gap-2">
              <p className="text-xs text-muted">
                🎖 このアバターはミント済み{' '}
                <a href={explorerAddressUrl(owned.assetAddress)} target="_blank" rel="noreferrer" className="text-accent underline">
                  Explorerで見る
                </a>
              </p>
              <button type="button" onClick={handleUpdate} disabled={busy !== 'idle'} className="pixel-btn px-5 py-2 text-xs self-start">
                {busy === 'updating' ? '⏳ 更新中…（Phantomで承認してください）' : '🔄 NFTを最新ステータスに更新'}
              </button>
            </div>
          )}

          {message && <p className="text-xs text-accent">{message}</p>}
          {error && <p className="text-xs text-danger break-all">✖ 失敗: {error}</p>}
        </div>
      )}
    </div>
  );
}
