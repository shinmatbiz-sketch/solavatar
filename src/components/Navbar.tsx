'use client';

import { useLanguage } from './i18n/LanguageProvider';
import { useRetroTheme } from './theme/RetroThemeProvider';
import { getMessages } from '@/lib/i18n/messages';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useWallet } from './wallet/WalletProvider';
import { shortAddress } from '@/lib/labels';

/** Deterministic pixel-dot color derived from the wallet address. */
function addressHue(address: string): number {
  let h = 0;
  for (let i = 0; i < address.length; i++) {
    h = (h * 31 + address.charCodeAt(i)) >>> 0;
  }
  return h % 360;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { installed, connectedAddress, connecting, connect, disconnect } = useWallet();

  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const prevAddressRef = useRef<string | null>(null);

  // On first connect, jump to the connected wallet's avatar page.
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

  // Close the wallet dropdown on outside click / Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const copyAddress = async () => {
    if (!connectedAddress) return;
    await navigator.clipboard.writeText(connectedAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const { locale, setLocale } = useLanguage();
  const { theme, setTheme } = useRetroTheme();
  const t = getMessages(locale).nav;

  const homeHref = connectedAddress ? `/w/${connectedAddress}` : '/';
  const homeActive = pathname === '/' || pathname.startsWith('/w/');
  const playgroundActive = pathname.startsWith('/playground');
  const companionActive = pathname.startsWith('/companion');

  return (
    <nav className="sticky top-0 z-40 h-[var(--nav-h)] flex items-center justify-between px-4 sm:px-6 bg-surface border-b-4 border-line">
      <div className="flex items-center gap-6 sm:gap-8">
        <Link
          href={homeHref}
          className="text-base sm:text-lg tracking-[0.2em] text-ink hover:text-accent flex items-center gap-2 font-arcade"
        >
          <span className="text-accent">▚▚</span>
          <span>
            SOLAVATAR<span className="blink text-accent">_</span>
          </span>
        </Link>

        <ul className="hidden md:flex list-none items-center gap-2">
          <li>
            <Link
              href={homeHref}
              aria-current={homeActive ? 'page' : undefined}
              className={`nav-link ${homeActive ? 'nav-link--active' : ''}`}
            >
              {homeActive && <span aria-hidden="true">▸ </span>}
              {t.statusSheet}
            </Link>
          </li>
          <li>
            <Link
              href="/playground"
              aria-current={playgroundActive ? 'page' : undefined}
              className={`nav-link ${playgroundActive ? 'nav-link--active' : ''}`}
            >
              {playgroundActive && <span aria-hidden="true">▸ </span>}
              {t.playground}
            </Link>
          </li>
          <li>
            <Link
              href="/companion"
              aria-current={companionActive ? 'page' : undefined}
              className={`nav-link ${companionActive ? 'nav-link--active' : ''}`}
            >
              {companionActive && <span aria-hidden="true">▸ </span>}
              {t.companion}
            </Link>
          </li>
        </ul>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div
          role="group"
          aria-label="8-bit Palette Theme"
          className="inline-flex items-center gap-1 border-2 border-line bg-bg p-1 font-arcade text-[10px]"
        >
          <button
            type="button"
            onClick={() => setTheme('famicom')}
            aria-pressed={theme === 'famicom'}
            title="Famicom Dark"
            className={`px-2 py-1 cursor-pointer ${
              theme === 'famicom'
                ? 'bg-primary text-[#111318] font-bold'
                : 'text-muted hover:text-ink'
            }`}
          >
            FC
          </button>
          <span className="text-line/70 select-none" aria-hidden="true">|</span>
          <button
            type="button"
            onClick={() => setTheme('gameboy')}
            aria-pressed={theme === 'gameboy'}
            title="Game Boy Green"
            className={`px-2 py-1 cursor-pointer ${
              theme === 'gameboy'
                ? 'bg-accent text-[#111318] font-bold'
                : 'text-muted hover:text-ink'
            }`}
          >
            GB
          </button>
        </div>

        <div
          role="group"
          aria-label={t.langSwitchAria}
          className="inline-flex items-center gap-1.5 border-2 border-line bg-bg p-1 font-arcade text-[10px]"
        >
          <button
            type="button"
            onClick={() => setLocale('ja')}
            aria-pressed={locale === 'ja'}
            className={`px-2 py-1 cursor-pointer ${
              locale === 'ja'
                ? 'bg-accent text-[#111318] font-bold'
                : 'text-muted hover:text-ink'
            }`}
          >
            JPN
          </button>
          <span className="text-line/70 select-none" aria-hidden="true">|</span>
          <button
            type="button"
            onClick={() => setLocale('en')}
            aria-pressed={locale === 'en'}
            className={`px-2 py-1 cursor-pointer ${
              locale === 'en'
                ? 'bg-accent text-[#111318] font-bold'
                : 'text-muted hover:text-ink'
            }`}
          >
            ENG
          </button>
        </div>

        {connectedAddress !== null ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="pixel-btn pixel-btn--ghost px-3.5 py-1.5 text-xs flex items-center gap-2"
            >
              <span
                aria-hidden="true"
                className="inline-block w-2.5 h-2.5 border border-bg"
                style={{
                  background: `hsl(${addressHue(connectedAddress)} 75% 60%)`,
                  imageRendering: 'pixelated',
                }}
              />
              {shortAddress(connectedAddress)}
              <span aria-hidden="true" className="text-muted">{menuOpen ? '▴' : '▾'}</span>
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="pixel-glass-card absolute right-0 top-[calc(100%+10px)] w-56 p-2 flex flex-col gap-1"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={copyAddress}
                  className="nav-menu-item"
                >
                  📋 {copied ? t.copied : t.copyAddress}
                </button>
                <Link
                  role="menuitem"
                  href={`/w/${connectedAddress}`}
                  onClick={() => setMenuOpen(false)}
                  className="nav-menu-item"
                >
                  👤 {t.viewMyAvatar}
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    disconnect();
                  }}
                  className="nav-menu-item nav-menu-item--danger"
                >
                  {t.disconnect}
                </button>
              </div>
            )}
          </div>
        ) : installed ? (
          <button
            type="button"
            onClick={() => connect()}
            disabled={connecting}
            className="pixel-btn px-3 sm:px-4 py-1.5 text-xs tracking-wider"
          >
            {connecting ? t.connecting : t.connect}
          </button>
        ) : (
          <a
            href="https://phantom.com/download"
            target="_blank"
            rel="noreferrer"
            className="pixel-btn pixel-btn--ghost px-3 sm:px-4 py-1.5 text-xs tracking-wider"
          >
            {t.getPhantom}
          </a>
        )}
      </div>
    </nav>
  );
}
