'use client';

import { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BASE58_ADDRESS } from '@/lib/address';
import { isDemoAddress } from '@/lib/fixtures';
import { generateCharacterData, computeFrontView, ANCIENT_STAGE } from '@/lib/skinGenerator';
import { getLocalizedElement } from '@/lib/skin/data';
import { useWallet } from '@/components/wallet/WalletProvider';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';
import {
  getMarketConditionCopy,
  type MarketCondition,
} from '@/lib/marketBuff';
import { BitBadge, BitCard } from '@/components/ui/8bit';
import { AvatarViewer3D } from '@/components/AvatarViewer3D';

export interface DemoProfileSummary {
  id: string;
  name: string;
  label: string;
  className: string;
  element: string;
  level: number;
  total: number;
  stage: number;
  rarity?: string;
  skill: string;
  colors?: {
    primary: string;
    secondary: string;
    accent: string;
  };
  skinPixels: number[];
}

interface ArenaSelectClientProps {
  initialP1?: string;
  initialP2?: string;
  demoProfiles?: Record<string, DemoProfileSummary>;
  marketCondition?: MarketCondition;
}

const DEMO_CHAR_IDS = [
  'demo:newbie',
  'demo:degen',
  'demo:og',
  'demo:ancient',
] as const;

function pickRandomDemoPair(): [string, string] {
  const r1 = DEMO_CHAR_IDS[Math.floor(Math.random() * DEMO_CHAR_IDS.length)];
  const filtered = DEMO_CHAR_IDS.filter((id) => id !== r1);
  const r2 = filtered[Math.floor(Math.random() * filtered.length)];
  return [r1, r2];
}

function isValidAddress(addr: string): boolean {
  const trimmed = addr.trim();
  if (!trimmed) return false;
  return isDemoAddress(trimmed) || BASE58_ADDRESS.test(trimmed);
}

function getCharStage(addr: string): number {
  if (addr === 'demo:ancient') return ANCIENT_STAGE;
  if (addr === 'demo:og') return 4;
  if (addr === 'demo:degen') return 2;
  return 0;
}

export function ArenaSelectClient({
  initialP1 = 'demo:degen',
  initialP2 = 'demo:og',
  demoProfiles = {},
  marketCondition,
}: ArenaSelectClientProps) {
  const router = useRouter();
  const { connectedAddress } = useWallet();
  const { locale } = useLanguage();
  const t = getMessages(locale).arena;
  const marketCopy = marketCondition
    ? getMarketConditionCopy(marketCondition, locale)
    : null;

  const [p1, setP1] = useState(initialP1);
  const [p2, setP2] = useState(initialP2);
  const [avatarMode, setAvatarMode] = useState<'3D' | '2D'>('3D');

  const p1Valid = isValidAddress(p1);
  const p2Valid = isValidAddress(p2);
  const canFight = p1Valid && p2Valid;

  // Swap P1 and P2
  const handleSwap = () => {
    setP1(p2);
    setP2(p1);
  };

  // Pick Random Matchup
  const handleRandom = () => {
    const [r1, r2] = pickRandomDemoPair();
    setP1(r1);
    setP2(r2);
  };

  // Launch Fight
  const handleFight = () => {
    if (!canFight) return;
    const targetUrl = `/playground/${encodeURIComponent(p1.trim())}/${encodeURIComponent(p2.trim())}`;
    router.push(targetUrl);
  };

  // Character preview generator
  const getFighterPreview = useCallback(
    (addr: string, isValid: boolean) => {
      if (!isValid) return null;
      const summary = demoProfiles[addr];
      if (summary) {
        const view = computeFrontView(summary.skinPixels, summary.stage);
        return {
          name: summary.name,
          className: summary.className,
          element: summary.element,
          level: summary.level,
          total: summary.total,
          stage: summary.stage,
          rarity: summary.rarity ?? 'rare',
          skill: summary.skill,
          colors: summary.colors ?? {
            primary: '#209cee',
            secondary: '#38bdf8',
            accent: '#92cc41',
          },
          skinPixels: summary.skinPixels,
          view,
        };
      }

      try {
        const stage = getCharStage(addr);
        const data = generateCharacterData(addr, stage);
        const view = computeFrontView(data.skinPixels, stage);
        return {
          name: data.name,
          className: data.className,
          element: data.element,
          level: data.stats.hp,
          total: Math.round((data.stats.hp + data.stats.atk + data.stats.def + data.stats.spd) / 4),
          stage,
          rarity: 'rare',
          skill: data.skill,
          colors: data.colors,
          skinPixels: data.skinPixels,
          view,
        };
      } catch {
        return null;
      }
    },
    [demoProfiles],
  );

  const p1Preview = useMemo(() => getFighterPreview(p1, p1Valid), [p1, p1Valid, getFighterPreview]);
  const p2Preview = useMemo(() => getFighterPreview(p2, p2Valid), [p2, p2Valid, getFighterPreview]);

  const renderSmallAvatar = (view: ReturnType<typeof computeFrontView>) => {
    const rects: React.ReactNode[] = [];
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 16; x++) {
        const c = view[y]?.[x];
        if (c && c.a > 0) {
          rects.push(
            <rect
              key={`${x}-${y}`}
              x={x + 8}
              y={y}
              width={1}
              height={1}
              fill={`rgba(${c.r},${c.g},${c.b},${c.a / 255})`}
            />,
          );
        }
      }
    }
    return (
      <svg
        viewBox="0 0 32 32"
        className="w-20 h-20"
        style={{ imageRendering: 'pixelated' }}
        shapeRendering="crispEdges"
      >
        {rects}
      </svg>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 flex flex-col gap-8 fade-in">
      {/* Title Header */}
      <div className="text-center flex flex-col items-center gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface border border-line text-xs font-arcade text-accent mb-1">
          <span>▚▚</span> {t.badge}
        </div>
        <h1 className="text-2xl sm:text-4xl font-arcade tracking-wider text-ink">
          {t.selectTitle}
        </h1>
        <p className="text-sm text-muted font-pixel max-w-md leading-6">
          {t.selectSubtitle}
        </p>
      </div>

      {/* Realtime Market Arena Weather (CoinGecko / GeckoTerminal) */}
      {marketCondition && marketCopy && (
        <BitCard
          tone={
            marketCondition.mood === 'sunny'
              ? 'accent'
              : marketCondition.mood === 'stormy'
                ? 'danger'
                : 'default'
          }
          className="p-4"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-arcade text-[10px] text-amber">
                  {marketCopy.icon} {marketCopy.title}
                </span>
                <BitBadge
                  tone={
                    marketCondition.mood === 'sunny'
                      ? 'success'
                      : marketCondition.mood === 'stormy'
                        ? 'danger'
                        : 'primary'
                  }
                >
                  {marketCopy.sourceLabel}
                </BitBadge>
              </div>
              <p className="mt-1 text-xs text-ink">
                {locale === 'en' ? 'Active Battle Effect: ' : 'バトル適用効果: '}
                <span className="font-bold text-accent">{marketCopy.effect}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {marketCondition.solPriceUsd > 0 && (
                <span className="border-2 border-line-dim bg-bg px-2.5 py-1">
                  SOL{' '}
                  <strong className="text-ink">
                    ${marketCondition.solPriceUsd.toFixed(2)}
                  </strong>{' '}
                  <span
                    className={
                      marketCondition.solChange24hPct >= 0
                        ? 'text-accent'
                        : 'text-danger'
                    }
                  >
                    ({marketCondition.solChange24hPct >= 0 ? '+' : ''}
                    {marketCondition.solChange24hPct.toFixed(1)}% 24h)
                  </span>
                </span>
              )}
              <a
                href="https://www.geckoterminal.com/?utm_source=solavatar&utm_medium=referral"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] text-muted underline hover:text-accent"
              >
                GeckoTerminal
              </a>
              <a
                href="https://www.coingecko.com/en/api?utm_source=solavatar&utm_medium=referral"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] text-muted underline hover:text-accent"
              >
                Powered by CoinGecko API
              </a>
            </div>
          </div>
          <p className="mt-2 border-t border-line-dim/40 pt-1.5 text-[10px] text-muted">
            {locale === 'en'
              ? 'Arena buffs are computed by Solavatar for gameplay (not official CoinGecko fields).'
              : '※相場バフは Solavatar 独自のゲーム補正であり、CoinGecko 公式の評価値ではありません。'}
          </p>
        </BitCard>
      )}

      {/* Recommended Match Cards (1-Click Direct Fight Links) */}
      <div className="flex flex-col gap-3">
        <span className="text-[10px] font-arcade text-muted uppercase tracking-wider">
          {t.recommendedHeading}
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {t.recommendedMatches.map((m) => (
            <Link
              key={m.title}
              href={`/playground/${encodeURIComponent(m.p1)}/${encodeURIComponent(m.p2)}`}
              className="p-3.5 text-left border border-line flex flex-col justify-between gap-2 pixel-glass-card pixel-glass-card--link hover:border-accent hover:bg-accent/10 transition-colors"
            >
              <div>
                <p className="text-xs font-arcade text-ink">{m.title}</p>
                <p className="text-[11px] text-muted font-pixel mt-1 leading-5">{m.desc}</p>
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-accent/80 border-t border-line/60 pt-2">
                <span>{m.p1.replace('demo:', '')}</span>
                <span className="text-amber">VS</span>
                <span>{m.p2.replace('demo:', '')}</span>
                <span className="text-accent text-[9px] font-arcade">⚔️ FIGHT →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Main Fighter Selection Box (2 Columns) */}
      <div className="flex items-center justify-end">
        <div
          role="group"
          aria-label={locale === 'en' ? 'Fighter preview mode' : 'ファイター表示モード切替'}
          className="flex items-center gap-1 border-2 border-line bg-bg p-0.5"
        >
          <span className="px-2 text-[10px] text-muted font-arcade">AVATAR</span>
          <button
            type="button"
            onClick={() => setAvatarMode('3D')}
            aria-pressed={avatarMode === '3D'}
            className={`px-2.5 py-0.5 text-[10px] font-arcade transition-colors ${
              avatarMode === '3D'
                ? 'bg-accent text-bg font-bold'
                : 'text-muted hover:text-ink'
            }`}
          >
            3D
          </button>
          <button
            type="button"
            onClick={() => setAvatarMode('2D')}
            aria-pressed={avatarMode === '2D'}
            className={`px-2.5 py-0.5 text-[10px] font-arcade transition-colors ${
              avatarMode === '2D'
                ? 'bg-accent text-bg font-bold'
                : 'text-muted hover:text-ink'
            }`}
          >
            2D
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
        {/* P1 Column */}
        <div className="pixel-frame p-5 bg-surface flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-line pb-2">
            <span className="text-xs font-arcade text-accent">{t.p1Header}</span>
            {connectedAddress && (
              <button
                type="button"
                onClick={() => setP1(connectedAddress)}
                className="pixel-btn pixel-btn--ghost px-2 py-0.5 text-[10px]"
              >
                {t.myWallet}
              </button>
            )}
          </div>

          {/* Quick Demo Chips */}
          <div className="flex flex-wrap gap-1.5">
            {t.demoChars.map((c) => {
              const summary = demoProfiles[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setP1(c.id)}
                  className={`px-2 py-1 text-[10px] font-pixel border ${
                    p1 === c.id
                      ? 'border-accent text-accent bg-accent/10'
                      : 'border-line text-muted hover:text-ink'
                  }`}
                >
                  {c.name} {summary ? `(Lv.${summary.level})` : ''}
                </button>
              );
            })}
          </div>

          {/* Address Input */}
          <div>
            <label htmlFor="p1-input" className="block text-[10px] text-muted mb-1 font-mono">
              {t.addressLabel}
            </label>
            <input
              id="p1-input"
              type="text"
              value={p1}
              onChange={(e) => setP1(e.target.value.trim())}
              placeholder={t.p1Placeholder}
              className="pixel-input w-full px-3 py-2 text-xs font-mono"
            />
            {!p1Valid && p1.length > 0 && (
              <p className="text-[10px] text-danger mt-1">{t.invalidAddress}</p>
            )}
          </div>

          {/* Fighter Preview */}
          <div className="min-h-32 pet-screen border border-line flex items-center justify-center p-3 shadow-inner">
            {p1Preview ? (
              <div className="flex items-center gap-3 w-full min-w-0">
                {avatarMode === '3D' ? (
                  <div className="w-24 h-24 shrink-0 border-2 border-line overflow-hidden">
                    <AvatarViewer3D
                      name={p1Preview.name}
                      element={p1Preview.element}
                      colors={p1Preview.colors}
                      skinPixels={p1Preview.skinPixels}
                      stage={p1Preview.stage}
                      rarity={p1Preview.rarity}
                      onWebGLUnavailable={() => setAvatarMode('2D')}
                    />
                  </div>
                ) : (
                  renderSmallAvatar(p1Preview.view)
                )}
                <div className="flex flex-col gap-1 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <p className="text-xs font-arcade text-ink truncate leading-relaxed py-0.5">{p1Preview.name}</p>
                    <span className="text-[9px] text-amber font-mono shrink-0">Lv.{p1Preview.level}</span>
                  </div>
                  <p className="text-[10px] text-accent font-pixel truncate">{t.classPrefix} {p1Preview.className}</p>
                  <p className="text-[10px] text-muted font-pixel truncate">{t.elementPrefix} {getLocalizedElement(p1Preview.element, locale)}</p>
                  <p className="text-[9px] text-amber font-mono">{t.scorePrefix} {p1Preview.total} {t.scoreUnit}</p>
                </div>
              </div>
            ) : (
              <span className="text-xs text-muted/60 font-pixel">{t.emptyPreview}</span>
            )}
          </div>
        </div>

        {/* Center Swap & VS Controls */}
        <div className="flex md:flex-col items-center justify-center gap-2 py-2">
          <button
            type="button"
            onClick={handleSwap}
            className="pixel-btn pixel-btn--ghost px-3 py-2 text-xs flex items-center gap-1"
            title={t.swapTitle}
          >
            <span className="font-arcade">⇄</span>
            <span className="text-[10px] hidden md:inline">{t.swapBtn}</span>
          </button>

          <span className="font-arcade text-amber text-lg px-2">VS</span>

          <button
            type="button"
            onClick={handleRandom}
            className="pixel-btn pixel-btn--ghost px-3 py-2 text-xs flex items-center gap-1"
            title={t.randomTitle}
          >
            <span>🎲</span>
            <span className="text-[10px] hidden md:inline">{t.randomBtn}</span>
          </button>
        </div>

        {/* P2 Column */}
        <div className="pixel-frame p-5 bg-surface flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-line pb-2">
            <span className="text-xs font-arcade text-danger">{t.p2Header}</span>
            {connectedAddress && (
              <button
                type="button"
                onClick={() => setP2(connectedAddress)}
                className="pixel-btn pixel-btn--ghost px-2 py-0.5 text-[10px]"
              >
                {t.myWallet}
              </button>
            )}
          </div>

          {/* Quick Demo Chips */}
          <div className="flex flex-wrap gap-1.5">
            {t.demoChars.map((c) => {
              const summary = demoProfiles[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setP2(c.id)}
                  className={`px-2 py-1 text-[10px] font-pixel border ${
                    p2 === c.id
                      ? 'border-danger text-danger bg-danger/10'
                      : 'border-line text-muted hover:text-ink'
                  }`}
                >
                  {c.name} {summary ? `(Lv.${summary.level})` : ''}
                </button>
              );
            })}
          </div>

          {/* Address Input */}
          <div>
            <label htmlFor="p2-input" className="block text-[10px] text-muted mb-1 font-mono">
              {t.addressLabel}
            </label>
            <input
              id="p2-input"
              type="text"
              value={p2}
              onChange={(e) => setP2(e.target.value.trim())}
              placeholder={t.p2Placeholder}
              className="pixel-input w-full px-3 py-2 text-xs font-mono"
            />
            {!p2Valid && p2.length > 0 && (
              <p className="text-[10px] text-danger mt-1">{t.invalidAddress}</p>
            )}
          </div>

          {/* Fighter Preview */}
          <div className="min-h-32 pet-screen border border-line flex items-center justify-center p-3 shadow-inner">
            {p2Preview ? (
              <div className="flex items-center gap-3 w-full min-w-0">
                {avatarMode === '3D' ? (
                  <div className="w-24 h-24 shrink-0 border-2 border-line overflow-hidden">
                    <AvatarViewer3D
                      name={p2Preview.name}
                      element={p2Preview.element}
                      colors={p2Preview.colors}
                      skinPixels={p2Preview.skinPixels}
                      stage={p2Preview.stage}
                      rarity={p2Preview.rarity}
                      onWebGLUnavailable={() => setAvatarMode('2D')}
                    />
                  </div>
                ) : (
                  <div className="shrink-0" style={{ transform: 'scaleX(-1)' }}>
                    {renderSmallAvatar(p2Preview.view)}
                  </div>
                )}
                <div className="flex flex-col gap-1 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <p className="text-xs font-arcade text-ink truncate leading-relaxed py-0.5">{p2Preview.name}</p>
                    <span className="text-[9px] text-amber font-mono shrink-0">Lv.{p2Preview.level}</span>
                  </div>
                  <p className="text-[10px] text-danger font-pixel truncate">{t.classPrefix} {p2Preview.className}</p>
                  <p className="text-[10px] text-muted font-pixel truncate">{t.elementPrefix} {getLocalizedElement(p2Preview.element, locale)}</p>
                  <p className="text-[9px] text-amber font-mono">{t.scorePrefix} {p2Preview.total} {t.scoreUnit}</p>
                </div>
              </div>
            ) : (
              <span className="text-xs text-muted/60 font-pixel">{t.emptyPreview}</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Fight CTA */}
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={handleFight}
          disabled={!canFight}
          className={`w-full max-w-md py-4 text-sm sm:text-base font-arcade tracking-widest text-[#06281a] ${
            canFight
              ? 'pixel-btn shadow-[0_0_24px_rgba(98,230,168,0.4)]'
              : 'opacity-50 cursor-not-allowed bg-muted text-bg border-line'
          }`}
        >
          {t.fightCta}
        </button>
        <span className="text-[11px] text-muted font-pixel">
          {t.deterministicNote}
        </span>
      </div>
    </div>
  );
}
