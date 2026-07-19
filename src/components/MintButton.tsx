'use client';

import { useState } from 'react';
import { usePhantom, getPhantomProvider } from './wallet/usePhantom';
import { mintAvatarNft, type MintResult } from '@/lib/nft/mint';
import { explorerAddressUrl, SOLANA_CLUSTER } from '@/lib/nft/config';
import { shortAddress } from '@/lib/labels';

interface Props {
  /** The wallet address whose avatar is shown on this page. */
  address: string;
  /** Demo pages cannot mint. */
  demoMode: boolean;
}

export function MintButton({ address, demoMode }: Props) {
  const { installed, connectedAddress, connecting, connect, disconnect } = usePhantom();
  const [minting, setMinting] = useState(false);
  const [result, setResult] = useState<MintResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (demoMode) return null;

  const isOwner = connectedAddress !== null && connectedAddress === address;

  const handleMint = async () => {
    const provider = getPhantomProvider();
    if (!provider) return;
    setMinting(true);
    setError(null);
    try {
      setResult(await mintAvatarNft(provider, address));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setMinting(false);
    }
  };

  return (
    <div className="pixel-frame p-5 flex flex-col gap-3">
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

          {isOwner && result === null && (
            <button type="button" onClick={handleMint} disabled={minting} className="pixel-btn px-5 py-2 text-xs self-start">
              {minting ? '⏳ ミント中…（Phantomで承認してください）' : '⚡ このアバターをNFTにミント'}
            </button>
          )}

          {result && (
            <p className="text-xs text-accent">
              ✅ ミント完了！{' '}
              <a href={explorerAddressUrl(result.assetAddress)} target="_blank" rel="noreferrer" className="underline">
                Explorerで見る
              </a>
            </p>
          )}

          {error && <p className="text-xs text-danger break-all">✖ 失敗: {error}</p>}
        </div>
      )}
    </div>
  );
}
