'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWallet } from './wallet/WalletProvider';
import { useLanguage } from './i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';

/** Mobile-only bottom tab bar (PancakeSwap-style). Hidden at md and up. */
export function BottomNav() {
  const pathname = usePathname();
  const { connectedAddress } = useWallet();
  const { locale } = useLanguage();
  const t = getMessages(locale).nav;

  const homeHref = connectedAddress ? `/w/${connectedAddress}` : '/';
  const tabs = [
    {
      href: '/companion',
      icon: '🛡️',
      label: t.mobileCompanion,
      active: pathname.startsWith('/companion'),
      disabled: false,
    },
    {
      href: homeHref,
      icon: '▚',
      label: t.mobileStatus,
      active: pathname === '/' || pathname.startsWith('/w/'),
      disabled: false,
    },
    {
      href: '/playground',
      icon: '⚔️',
      label: t.mobilePlayground,
      active: pathname.startsWith('/playground'),
      disabled: false,
    },
  ];

  return (
    <nav className="bottom-nav md:hidden" aria-label={t.mobileAriaLabel}>
      <ul className="grid grid-cols-3 h-[var(--bottom-nav-h)] list-none">
        {tabs.map((tab) => (
          <li key={tab.href} className="relative">
            {tab.active && (
              <span
                aria-hidden="true"
                className="absolute top-0 inset-x-4 h-[3px] bg-accent"
              />
            )}
            {tab.disabled ? (
              <span
                className="h-full flex flex-col items-center justify-center gap-1 select-none text-muted cursor-default"
              >
                <span aria-hidden="true" className="text-base leading-none">{tab.icon}</span>
                <span className="text-[10px] tracking-wider">{tab.label}</span>
              </span>
            ) : (
              <Link
                href={tab.href}
                aria-current={tab.active ? 'page' : undefined}
                className={`h-full flex flex-col items-center justify-center gap-1 select-none ${
                  tab.active ? 'text-accent' : 'text-muted hover:text-ink'
                }`}
              >
                <span aria-hidden="true" className="text-base leading-none">{tab.icon}</span>
                <span className="text-[10px] tracking-wider">{tab.label}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
