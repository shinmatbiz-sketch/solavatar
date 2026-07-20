'use client';

import { useEffect, useState } from 'react';
import { getPhantomProvider } from './wallet/usePhantom';
import { useWallet } from './wallet/WalletProvider';
import { mintAvatarNft } from '@/lib/nft/mint';
import { updateAvatarNft } from '@/lib/nft/update';
import { findAvatarAsset, type OwnedAvatarAsset } from '@/lib/nft/assets';
import { explorerAddressUrl, SOLANA_CLUSTER } from '@/lib/nft/config';

interface Props {
  /** The wallet address whose avatar is shown on this page. */
  address: string;
  /** Demo pages cannot mint. */
  demoMode: boolean;
}

type Busy = 'idle' | 'minting' | 'updating';

export function MintButton({ address, demoMode }: Props) {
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
      setMessage(`✅ ミント完了！`);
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
      setMessage(`✅ 更新完了！（${r.newName}）`);
    } catch (e) {
      setError(formatError(e));
    } finally {
      setBusy('idle');
    }
  };

  const formatError = (error: unknown): string => {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('no record of a prior credit')) {
      return `SOL残高がありません（クラスタ: ${SOLANA_CLUSTER}）。ウォレットに入金してください。`;
    }
    if (msg.includes('User rejected')) {
      return 'Phantomで承認がキャンセルされました。';
    }
    if (msg.includes('blockhash')) {
      return '時間切れです。もう一度お試しください。';
    }
    return msg;
  };

  return (
    <div className="pixel-glass-card p-5 flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <span className="text-[10px] text-muted uppercase tracking-widest font-arcade">
          MINT AS NFT — Metaplex Core / {SOLANA_CLUSTER}
        </span>
        {SOLANA_CLUSTER === 'mainnet-beta' && (
          <p className="text-[10px] text-amber border border-amber/20 bg-amber/5 px-2 py-1 leading-4">
            ⚠ メインネットです。ミントには実費（約0.004 SOL + 手数料）がかかります。
          </p>
        )}
      </div>

      {connectedAddress === null && (
        <p className="text-xs text-muted leading-5">
          🔑 右上の「CONNECT」からウォレットを挿すと、ミント状態を確認できます
        </p>
      )}

      {connectedAddress !== null && (
        <div className="flex flex-col gap-3">
          {!isOwner && (
            <p className="text-xs text-amber">
              このアバターの持ち主のウォレットを接続するとミントできます（自分のアバターのみミント可能）。
            </p>
          )}

          {isOwner && checking && (
            <p className="text-xs text-muted">ミント状況を確認中…</p>
          )}

          {isOwner && !checking && owned === null && (
            <button type="button" onClick={handleMint} disabled={busy !== 'idle'} className="pixel-btn px-5 py-2 text-xs self-start">
              {busy === 'minting' ? '⏳ ミント中…（Phantomで承認してください）' : '⚡ このアバターをNFTにミント'}
            </button>
          )}

          {isOwner && !checking && owned != null && (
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
