'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { usePhantom } from './wallet/usePhantom';
import { shortAddress } from '@/lib/labels';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { installed, connectedAddress, connecting, connect, disconnect } = usePhantom();

  const prevAddressRef = useRef<string | null>(null);

  useEffect(() => {
    const prevAddress = prevAddressRef.current;
    if (prevAddress === null && connectedAddress !== null) {
      const targetPath = `/w/${connectedAddress}`;
      if (pathname !== targetPath) {
        router.push(targetPath);
      }
    }
    prevAddressRef.current = connectedAddress;
  }, [connectedAddress, pathname, router]);

  return (
    <nav className="sticky top-0 z-50 h-[72px] flex items-center justify-between px-6 bg-[rgba(11,14,29,0.7)] backdrop-blur-md border-b-2 border-line/80 shadow-lg">
      <div className="flex items-center gap-9">
        <Link href={connectedAddress ? `/w/${connectedAddress}` : '/'} className="text-xl font-extrabold tracking-widest text-ink hover:text-accent flex items-center gap-2">
          <span className="text-accent font-retro">▚▚</span> SOLAVATAR<span className="blink text-accent">_</span>
        </Link>
        <ul className="flex list-none gap-6">
          <li className={`nav-item ${pathname === '/' || pathname.startsWith('/w/') ? 'text-accent' : 'text-muted'}`}>
            <Link href={connectedAddress ? `/w/${connectedAddress}` : '/'} className="text-sm font-semibold tracking-wider font-pixel px-3 py-2 rounded transition hover:text-accent hover:bg-white/5">
              ステータスシート
            </Link>
          </li>
          <li className={`nav-item ${pathname === '/avatar' ? 'text-accent' : 'text-muted'}`}>
            <Link href="/avatar" className="text-sm font-semibold tracking-wider font-pixel px-3 py-2 rounded transition hover:text-accent hover:bg-white/5">
              (メンテ中)プレイグラウンド
            </Link>
          </li>
        </ul>
      </div>

      <div className="flex items-center gap-4">
        {installed && connectedAddress !== null ? (
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted border border-line bg-white/3 px-3.5 py-1.5 font-pixel">
              接続中: {shortAddress(connectedAddress)}
            </span>
            <button
              type="button"
              onClick={() => disconnect()}
              className="pixel-btn pixel-btn--ghost px-4 py-1.5 text-xs"
            >
              切断
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => connect()}
            disabled={connecting}
            className="pixel-btn px-4 py-1.5 text-xs"
          >
            {connecting ? '接続中…' : '👻 Phantomを接続'}
          </button>
        )}
      </div>
    </nav>
  );
}
