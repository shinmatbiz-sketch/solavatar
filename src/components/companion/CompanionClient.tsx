'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  COMPANION_PRESET_TOKENS,
  DEFAULT_FIAT_RATES,
  detectPreferredFiatCurrency,
  FIAT_CURRENCY_META,
  formatFriendlyApiError,
  SUPPORTED_FIAT_CURRENCIES,
  type DataSourceMode,
  type FiatCurrency,
  type MarketPulse,
  type MintAuthorityInfo,
  type TokenOnchainSnapshot,
  type TokenSearchCandidate,
  WRAPPED_SOL_MINT,
} from '@/lib/coingecko';
import { generateAvatarSvg, generateCharacterData } from '@/lib/skinGenerator';
import { CoinGeckoAttribution } from '../CoinGeckoAttribution';
import { AvatarViewer3D } from '../AvatarViewer3D';
import type { TokenForensicsExtra } from '@/lib/detective/types';
import { getCompanionMessages } from '@/lib/i18n/companionMessages';
import { estimateQuickBuy, type TokenSafetyReport } from '@/lib/tokenSafety';
import { useLanguage } from '../i18n/LanguageProvider';
import {
  clearRecentChecks,
  loadRecentChecks,
  recordRecentCheck,
  type RecentCheckEntry,
} from '@/lib/companionHistory';
import {
  BitAlert,
  BitBadge,
  type BitBadgeTone,
  BitButton,
  BitCard,
  BitDialogue,
  BitInput,
  BitLinkButton,
  BitTabButton,
} from '../ui/8bit';
import { DetectiveQuizPanel } from './DetectiveQuizPanel';
import { SparklineChart } from './SparklineChart';
import type { RwaReferenceSpread } from '@/lib/tokenCheckService';

type CompanionTab = 'check' | 'quiz';

interface CheckPayload {
  snapshot: TokenOnchainSnapshot;
  authorities: MintAuthorityInfo;
  report: TokenSafetyReport;
  forensicsExtra: TokenForensicsExtra | null;
  rates: Record<FiatCurrency, number>;
  checkedAt: string;
  searchQuery?: string;
  lookalikeCandidates?: TokenSearchCandidate[];
  rwaReference?: RwaReferenceSpread | null;
}

function formatFiat(
  usd: number,
  currency: FiatCurrency,
  rates: Record<FiatCurrency, number>,
): string {
  const rate = rates[currency] ?? DEFAULT_FIAT_RATES[currency] ?? 1;
  const val = usd * rate;
  const meta = FIAT_CURRENCY_META[currency];
  const symbol = meta.symbol;
  if (val === 0) return `${symbol}0`;
  if (meta.highUnit) {
    if (val >= 100) return `${symbol}${Math.round(val).toLocaleString('en-US')}`;
    if (val >= 1) return `${symbol}${val.toFixed(2)}`;
    return `${symbol}${val.toPrecision(3)}`;
  }
  if (val >= 1) return `${symbol}${val.toFixed(2)}`;
  if (val >= 0.01) return `${symbol}${val.toFixed(4)}`;
  return `${symbol}${val.toPrecision(3)}`;
}

function sourceBadgeText(mode: DataSourceMode): string {
  if (mode === 'pro') return 'CoinGecko Pro/Analyst API';
  if (mode === 'demo') return 'CoinGecko Demo API';
  return 'GeckoTerminal Public API';
}

function signalToTone(signal: 'safe' | 'caution' | 'danger'): BitBadgeTone {
  if (signal === 'safe') return 'success';
  if (signal === 'caution') return 'warning';
  return 'danger';
}

function signalToAlertTone(signal: 'safe' | 'caution' | 'danger') {
  if (signal === 'safe') return 'success' as const;
  if (signal === 'caution') return 'warning' as const;
  return 'danger' as const;
}

function signalDot(signal: 'safe' | 'caution' | 'danger'): string {
  if (signal === 'safe') return '🟢';
  if (signal === 'caution') return '🟡';
  return '🔴';
}

export function CompanionClient({
  initialMint,
  initialTab = 'check',
  initialPool,
}: {
  initialMint?: string;
  initialTab?: CompanionTab;
  initialPool?: string;
}) {
  const { locale } = useLanguage();
  const t = getCompanionMessages(locale);

  const [activeTab, setActiveTab] = useState<CompanionTab>(initialTab);
  const [quizPool, setQuizPool] = useState<string | undefined>(initialPool);

  const [currency, setCurrency] = useState<FiatCurrency>('USD');
  const [pulse, setPulse] = useState<MarketPulse | null>(null);
  const [pulseError, setPulseError] = useState<string | null>(null);

  const [mintInput, setMintInput] = useState<string>(initialMint || WRAPPED_SOL_MINT);
  const [activeMint, setActiveMint] = useState<string>(initialMint || WRAPPED_SOL_MINT);
  const [checkData, setCheckData] = useState<CheckPayload | null>(null);
  const [checkLoading, setCheckLoading] = useState<boolean>(true);
  const [checkError, setCheckError] = useState<string | null>(null);

  const [spendInput, setSpendInput] = useState<string>('100');
  const [avatarMode, setAvatarMode] = useState<'3D' | '2D'>('3D');
  const [showEvidence, setShowEvidence] = useState<boolean>(false);
  const [recentChecks, setRecentChecks] = useState<RecentCheckEntry[]>([]);
  const [copiedChallenge, setCopiedChallenge] = useState<boolean>(false);
  const [copiedBlink, setCopiedBlink] = useState<boolean>(false);
  const [copiedCheckBlink, setCopiedCheckBlink] = useState<boolean>(false);
  const [copiedWarning, setCopiedWarning] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    const detected =
      typeof navigator !== 'undefined'
        ? detectPreferredFiatCurrency(navigator.language)
        : 'USD';
    Promise.resolve().then(() => {
      if (!mounted) return;
      setRecentChecks(loadRecentChecks());
      if (detected !== 'USD') {
        setCurrency(detected);
        setSpendInput(FIAT_CURRENCY_META[detected].defaultSpend);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleCurrencyChange = (next: FiatCurrency) => {
    setCurrency(next);
    const defaultValues = new Set(
      Object.values(FIAT_CURRENCY_META).map((m) => m.defaultSpend),
    );
    if (defaultValues.has(spendInput)) {
      setSpendInput(FIAT_CURRENCY_META[next].defaultSpend);
    }
  };

  const runTokenCheck = useCallback(async (mint: string) => {
    const clean = mint.trim();
    if (!clean) return;
    setActiveMint(clean);
    setMintInput(clean);
    setCheckLoading(true);
    setCheckError(null);
    try {
      const res = await fetch(`/api/companion/check?mint=${encodeURIComponent(clean)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
      const payload = json as CheckPayload;
      setCheckData(payload);
      setRecentChecks(
        recordRecentCheck({
          mint: payload.snapshot.mint,
          symbol: payload.snapshot.symbol,
          name: payload.snapshot.name,
          signal: payload.report.overall,
          priceUsd: payload.snapshot.priceUsd,
          checkedAt: payload.checkedAt,
        }),
      );
    } catch (err) {
      setCheckError(err instanceof Error ? err.message : 'Token check failed');
    } finally {
      setCheckLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/companion/pulse')
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
        return json as MarketPulse;
      })
      .then((data) => {
        if (active) setPulse(data);
      })
      .catch((err) => {
        if (active) {
          setPulseError(err instanceof Error ? err.message : 'Market pulse unavailable');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const mint = (initialMint || WRAPPED_SOL_MINT).trim();
    fetch(`/api/companion/check?mint=${encodeURIComponent(mint)}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
        return json as CheckPayload;
      })
      .then((data) => {
        if (active) {
          setCheckData(data);
          setCheckError(null);
          setRecentChecks(
            recordRecentCheck({
              mint: data.snapshot.mint,
              symbol: data.snapshot.symbol,
              name: data.snapshot.name,
              signal: data.report.overall,
              priceUsd: data.snapshot.priceUsd,
              checkedAt: data.checkedAt,
            }),
          );
        }
      })
      .catch((err) => {
        if (active) {
          setCheckError(err instanceof Error ? err.message : 'Token check failed');
        }
      })
      .finally(() => {
        if (active) setCheckLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialMint]);

  const handleOpenQuizForPool = (poolAddress: string) => {
    setQuizPool(poolAddress);
    setActiveTab('quiz');
  };

  const handleInspectMintFromQuiz = (mint: string) => {
    setActiveTab('check');
    void runTokenCheck(mint);
  };

  const handleCopyChallenge = async (poolAddress: string) => {
    const url = `${window.location.origin}/companion?tab=quiz&pool=${encodeURIComponent(poolAddress)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedChallenge(true);
      window.setTimeout(() => setCopiedChallenge(false), 2200);
    } catch {
      setCopiedChallenge(false);
    }
  };

  const handleCopyBlink = async (poolAddress: string) => {
    const actionUrl = `${window.location.origin}/api/actions/case/${poolAddress}`;
    const dialUrl = `https://dial.to/?action=solana-action:${encodeURIComponent(actionUrl)}&cluster=devnet`;
    try {
      await navigator.clipboard.writeText(dialUrl);
      setCopiedBlink(true);
      window.setTimeout(() => setCopiedBlink(false), 2200);
    } catch {
      setCopiedBlink(false);
    }
  };

  const handleCopyWarning = async (mint: string) => {
    const url = `${window.location.origin}/companion?mint=${encodeURIComponent(mint)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedWarning(true);
      window.setTimeout(() => setCopiedWarning(false), 2200);
    } catch {
      setCopiedWarning(false);
    }
  };

  const handleCopyCheckBlink = async (mint: string) => {
    const actionUrl = `${window.location.origin}/api/actions/check/${encodeURIComponent(mint)}`;
    const dialUrl = `https://dial.to/?action=solana-action:${encodeURIComponent(actionUrl)}`;
    try {
      await navigator.clipboard.writeText(dialUrl);
      setCopiedCheckBlink(true);
      window.setTimeout(() => setCopiedCheckBlink(false), 2200);
    } catch {
      setCopiedCheckBlink(false);
    }
  };

  const handleClearRecent = () => {
    clearRecentChecks();
    setRecentChecks([]);
  };

  const rates: Record<FiatCurrency, number> =
    checkData?.rates ?? pulse?.rates ?? DEFAULT_FIAT_RATES;
  const dataSource: DataSourceMode =
    checkData?.snapshot.dataSource ?? pulse?.dataSource ?? 'public';

  const spendNum = Math.max(0, Number.parseFloat(spendInput) || 0);
  const buyEstimate = checkData
    ? estimateQuickBuy(
        spendNum,
        rates[currency] || 1,
        checkData.snapshot.priceUsd,
        checkData.snapshot.poolTvlUsd,
      )
    : null;

  const moodInfo = pulse ? t.moodLabels[pulse.mood] : t.moodLabels.calm;
  const moodEmoji =
    pulse?.mood === 'sunny' ? '☀️' : pulse?.mood === 'stormy' ? '⛈️' : '🌤️';
  const companionStage =
    pulse?.mood === 'sunny' ? 5 : pulse?.mood === 'stormy' ? 2 : 3;
  const companionChar = useMemo(
    () => generateCharacterData(activeMint || WRAPPED_SOL_MINT, companionStage),
    [activeMint, companionStage],
  );
  const companionAvatarSvg = useMemo(
    () => generateAvatarSvg(activeMint || WRAPPED_SOL_MINT, companionStage),
    [activeMint, companionStage],
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
      {/* Top Banner: 8bitcn BitCard + 2 Mode Tabs + BitDialogue RPG Speech Box */}
      <BitCard title={t.title} tone="accent" className="mb-6 p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <BitBadge tone="success">{sourceBadgeText(dataSource)}</BitBadge>
            </div>
            <p className="mt-2.5 text-sm text-muted">{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 self-start md:self-auto">
            {activeTab === 'check' && (
              <>
                {(['USD', 'JPY', 'EUR'] as const).map((cur) => (
                  <BitButton
                    key={cur}
                    size="xs"
                    variant={currency === cur ? 'success' : 'default'}
                    onClick={() => handleCurrencyChange(cur)}
                    className="font-arcade text-[10px]"
                  >
                    {cur}
                  </BitButton>
                ))}
                <select
                  aria-label="Fiat Currency"
                  value={currency}
                  onChange={(e) =>
                    handleCurrencyChange(e.target.value as FiatCurrency)
                  }
                  className="border-2 border-line bg-bg px-2 py-1 font-arcade text-[10px] text-ink focus:border-accent focus:outline-none"
                >
                  {SUPPORTED_FIAT_CURRENCIES.map((cur) => (
                    <option key={cur} value={cur}>
                      {cur} ({FIAT_CURRENCY_META[cur].symbol})
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>
        </div>

        {/* 2-Mode Switcher: Token Check vs 60s Scam Quiz */}
        <div
          className="mt-4 grid grid-cols-1 gap-3 border-t-2 border-line-dim pt-4 sm:grid-cols-2"
          role="tablist"
          aria-label="Token Companion Mode"
        >
          <BitTabButton
            active={activeTab === 'check'}
            onClick={() => setActiveTab('check')}
          >
            🛡️ {t.tabCheck}
          </BitTabButton>

          <BitTabButton
            active={activeTab === 'quiz'}
            onClick={() => setActiveTab('quiz')}
          >
            🔍 {t.tabQuiz}
          </BitTabButton>
        </div>

        {/* RPG Character Dialogue (8bitcn BitDialogue) */}
        {activeTab === 'check' && (
          <div className="mt-4 border-t-2 border-line-dim pt-4">
            <BitDialogue
              portrait={
                avatarMode === '3D' ? (
                  <AvatarViewer3D
                    name={companionChar.name}
                    element={companionChar.element}
                    colors={companionChar.colors}
                    skinPixels={companionChar.skinPixels}
                    stage={companionStage}
                    rarity={pulse?.mood === 'sunny' ? 'legend' : 'rare'}
                    onWebGLUnavailable={() => setAvatarMode('2D')}
                  />
                ) : (
                  <div
                    className="h-full w-full p-0.5 flex items-center justify-center [&>svg]:h-full [&>svg]:w-full"
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: companionAvatarSvg }}
                  />
                )
              }
              speaker={`${moodEmoji} ${moodInfo.badge}`}
              tone={
                pulse?.mood === 'sunny'
                  ? 'success'
                  : pulse?.mood === 'stormy'
                    ? 'danger'
                    : 'info'
              }
              meta={
                <span className="inline-flex flex-wrap items-center gap-2">
                  {pulse && pulse.solPriceUsd > 0 && (
                    <span>
                      SOL {formatFiat(pulse.solPriceUsd, currency, rates)} (
                      <span
                        className={
                          pulse.solChange24hPct >= 0 ? 'text-accent' : 'text-danger'
                        }
                      >
                        {pulse.solChange24hPct >= 0 ? '+' : ''}
                        {pulse.solChange24hPct.toFixed(1)}% 24h
                      </span>
                      )
                    </span>
                  )}
                  <span
                    role="group"
                    aria-label={locale === 'en' ? 'Avatar display mode' : 'アバター表示切替'}
                    className="inline-flex items-center border border-line bg-bg p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setAvatarMode('3D')}
                      aria-pressed={avatarMode === '3D'}
                      className={`px-1.5 py-0 text-[9px] font-arcade ${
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
                      className={`px-1.5 py-0 text-[9px] font-arcade ${
                        avatarMode === '2D'
                          ? 'bg-accent text-bg font-bold'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      2D
                    </button>
                  </span>
                </span>
              }
            >
              {pulseError ? t.loadingPulse : moodInfo.bubble}
            </BitDialogue>
          </div>
        )}
      </BitCard>

      {/* Tab 2: 60-Second Rug Detective Quiz */}
      {activeTab === 'quiz' ? (
        <DetectiveQuizPanel
          initialPool={quizPool}
          onClearInitialPool={() => setQuizPool(undefined)}
          onInspectMint={handleInspectMintFromQuiz}
        />
      ) : (
        <>
          {/* Tab 1 Step 1: Search & Presets + Trending */}
          <BitCard className="mb-6 p-5">
            <label
              htmlFor="companion-mint-input"
              className="mb-2.5 block text-xs font-bold tracking-wider text-amber"
            >
              ▸ {t.searchLabel}
            </label>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runTokenCheck(mintInput);
              }}
              className="flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <BitInput
                id="companion-mint-input"
                name="mintAddress"
                type="text"
                value={mintInput}
                onChange={(e) => setMintInput(e.target.value)}
                placeholder={t.searchPlaceholder}
                wrapperClassName="flex-1"
              />
              <BitButton
                type="submit"
                disabled={checkLoading}
                variant="success"
                size="md"
              >
                {t.searchBtn}
              </BitButton>
            </form>

            <div className="mt-4">
              <div className="mb-2 text-[11px] text-muted">{t.presetsHeading}</div>
              <div className="flex flex-wrap gap-2.5">
                {COMPANION_PRESET_TOKENS.map((tok) => (
                  <BitButton
                    key={tok.mint}
                    size="xs"
                    variant={activeMint === tok.mint ? 'primary' : 'default'}
                    onClick={() => void runTokenCheck(tok.mint)}
                  >
                    {tok.symbol}
                  </BitButton>
                ))}
              </div>
            </div>

            {pulse && pulse.trendingTokens.length > 0 && (
              <div className="mt-4 border-t-2 border-line-dim pt-3">
                <div className="mb-2 text-[11px] text-muted">{t.trendingHeading}</div>
                <div className="flex flex-wrap gap-2.5">
                  {pulse.trendingTokens.map((tr) => (
                    <BitButton
                      key={tr.mint}
                      size="xs"
                      variant={activeMint === tr.mint ? 'primary' : 'outline'}
                      onClick={() => void runTokenCheck(tr.mint)}
                    >
                      <span className="font-bold">{tr.symbol}</span>
                      <span
                        className={
                          tr.change24hPct >= 0 ? 'text-accent' : 'text-danger'
                        }
                      >
                        {tr.change24hPct >= 0 ? '+' : ''}
                        {tr.change24hPct.toFixed(1)}%
                      </span>
                    </BitButton>
                  ))}
                </div>
              </div>
            )}

            {recentChecks.length > 0 && (
              <div className="mt-4 border-t-2 border-line-dim pt-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted">{t.recentHeading}</span>
                  <button
                    type="button"
                    onClick={handleClearRecent}
                    className="text-[11px] text-muted underline hover:text-ink"
                  >
                    {t.clearRecentBtn}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentChecks.map((rc) => (
                    <BitButton
                      key={rc.mint}
                      size="xs"
                      variant={activeMint === rc.mint ? 'primary' : 'default'}
                      onClick={() => void runTokenCheck(rc.mint)}
                    >
                      <span>{signalDot(rc.signal)}</span>
                      <span className="font-bold">{rc.symbol}</span>
                    </BitButton>
                  ))}
                </div>
              </div>
            )}
          </BitCard>

          {checkError && (
            <BitAlert tone="danger" className="mb-6 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>{formatFriendlyApiError(checkError, locale)}</span>
                <BitButton
                  type="button"
                  size="xs"
                  variant="warning"
                  onClick={() => void runTokenCheck(activeMint)}
                >
                  {locale === 'en' ? 'Retry' : 'やり直す'}
                </BitButton>
              </div>
            </BitAlert>
          )}

          {checkLoading && (
            <BitCard className="mb-6 p-8 text-center">
              <p className="text-sm text-accent">
                {t.loadingCheck}
                <span className="loading-dot">.</span>
                <span className="loading-dot">.</span>
                <span className="loading-dot">.</span>
              </p>
            </BitCard>
          )}

          {!checkLoading && checkData && (
            <>
              {/* Lookalike / Impersonation Guard when symbol search finds multiple contracts */}
              {checkData.lookalikeCandidates &&
                checkData.lookalikeCandidates.length > 1 && (
                  <BitAlert tone="warning" className="mb-6">
                    <div className="text-xs font-bold text-ink">
                      ⚠️{' '}
                      {t.lookalikeTitle(
                        checkData.searchQuery || checkData.snapshot.symbol,
                        checkData.lookalikeCandidates.length,
                      )}
                    </div>
                    <p className="mt-1 text-xs text-muted">{t.lookalikeDesc}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {checkData.lookalikeCandidates.map((cand) => {
                        const isActiveCand =
                          cand.mint === checkData.snapshot.mint;
                        const shortMint = `${cand.mint.slice(0, 4)}..${cand.mint.slice(-4)}`;
                        const tvlText =
                          cand.tvlUsd >= 1_000_000
                            ? `$${(cand.tvlUsd / 1_000_000).toFixed(1)}M`
                            : cand.tvlUsd >= 1_000
                              ? `$${(cand.tvlUsd / 1_000).toFixed(0)}K`
                              : `$${Math.round(cand.tvlUsd)}`;
                        return (
                          <button
                            key={cand.mint}
                            type="button"
                            onClick={() => void runTokenCheck(cand.mint)}
                            className={`border-2 px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                              isActiveCand
                                ? 'border-accent bg-accent/15 font-bold text-ink'
                                : 'border-line-dim bg-bg text-ink hover:border-amber'
                            }`}
                          >
                            <span className="font-bold">{cand.symbol}</span>{' '}
                            <span className="text-muted">({shortMint})</span> ·{' '}
                            <span className="text-muted">TVL {tvlText}</span>
                          </button>
                        );
                      })}
                    </div>
                  </BitAlert>
                )}

              {/* Tab 1 Step 2: 3-Color Signal + Quiz Handoff + 24h Sparkline */}
              <BitCard className="mb-6 p-5">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-3">
                      {checkData.snapshot.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={checkData.snapshot.imageUrl}
                          alt={checkData.snapshot.symbol}
                          className="h-11 w-11 border-2 border-line bg-bg object-cover"
                        />
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-bold text-ink">
                            {checkData.snapshot.name} ({checkData.snapshot.symbol})
                          </h2>
                          {checkData.report.gtScore !== null &&
                            checkData.report.gtScore !== undefined && (
                              <BitBadge tone="warning">
                                {t.gtScoreLabel}: {checkData.report.gtScore.toFixed(0)}/100
                              </BitBadge>
                            )}
                        </div>
                        <div className="mt-1 text-sm text-muted">
                          {formatFiat(checkData.snapshot.priceUsd, currency, rates)}{' '}
                          <span
                            className={
                              checkData.snapshot.change24hPct >= 0
                                ? 'text-accent'
                                : 'text-danger'
                            }
                          >
                            ({checkData.snapshot.change24hPct >= 0 ? '+' : ''}
                            {checkData.snapshot.change24hPct.toFixed(2)}% 24h)
                          </span>
                          {checkData.snapshot.topDexName && (
                            <span className="ml-2 text-xs text-muted">
                              · {checkData.snapshot.topDexName}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <BitAlert
                      tone={signalToAlertTone(checkData.report.overall)}
                      className="mt-4"
                    >
                      <div className="flex items-center gap-2 font-arcade text-xs text-ink">
                        <span>{signalDot(checkData.report.overall)}</span>
                        <span>{t.signalHeadlines[checkData.report.overall].label}</span>
                      </div>
                      <p className="mt-2 text-sm text-ink">
                        {t.signalHeadlines[checkData.report.overall].advice}
                      </p>
                    </BitAlert>

                    {/* Verdict-Linked Next Step Actions */}
                    <div className="mt-4 border-t-2 border-line-dim/60 pt-3">
                      <div className="mb-2 text-[11px] font-bold text-muted">
                        ▸ {t.nextStepHeading}
                      </div>

                      {checkData.report.overall === 'danger' && (
                        <p className="mb-2.5 text-xs font-bold text-danger">
                          ⚠️ {t.dangerAvoidNote}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2.5">
                        {checkData.report.overall === 'safe' && (
                          <BitLinkButton
                            href={
                              checkData.snapshot.mint === WRAPPED_SOL_MINT
                                ? 'https://jup.ag/swap/USDC-So11111111111111111111111111111111111111112'
                                : `https://jup.ag/swap/SOL-${encodeURIComponent(checkData.snapshot.mint)}`
                            }
                            target="_blank"
                            rel="noreferrer"
                            variant="success"
                            size="sm"
                          >
                            {t.swapJupiterSafeBtn}
                          </BitLinkButton>
                        )}

                        {checkData.report.overall === 'caution' && (
                          <BitLinkButton
                            href={
                              checkData.snapshot.mint === WRAPPED_SOL_MINT
                                ? 'https://jup.ag/swap/USDC-So11111111111111111111111111111111111111112'
                                : `https://jup.ag/swap/SOL-${encodeURIComponent(checkData.snapshot.mint)}`
                            }
                            target="_blank"
                            rel="noreferrer"
                            variant="default"
                            size="sm"
                          >
                            {t.swapJupiterCautionBtn}
                          </BitLinkButton>
                        )}

                        {checkData.report.overall === 'danger' && (
                          <BitButton
                            variant="danger"
                            size="sm"
                            onClick={() =>
                              void handleCopyWarning(checkData.snapshot.mint)
                            }
                          >
                            {copiedWarning
                              ? t.copiedWarningBtn
                              : t.shareWarningBtn}
                          </BitButton>
                        )}

                        <BitButton
                          variant="warning"
                          size="sm"
                          onClick={() =>
                            void handleCopyCheckBlink(checkData.snapshot.mint)
                          }
                        >
                          {copiedCheckBlink
                            ? t.copiedCheckBlinkBtn
                            : t.copyCheckBlinkBtn}
                        </BitButton>

                        {checkData.snapshot.topPoolAddress && (
                          <BitLinkButton
                            href={`https://www.geckoterminal.com/solana/pools/${encodeURIComponent(
                              checkData.snapshot.topPoolAddress,
                            )}?utm_source=solavatar&utm_medium=referral`}
                            target="_blank"
                            rel="noreferrer"
                            variant="outline"
                            size="sm"
                          >
                            {t.openGeckoTerminalBtn}
                          </BitLinkButton>
                        )}
                      </div>
                    </div>

                    {/* Seamless Quiz + Friend Challenge + Blink Links */}
                    {checkData.snapshot.topPoolAddress && (
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <BitButton
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            handleOpenQuizForPool(checkData.snapshot.topPoolAddress!)
                          }
                        >
                          🔍 {t.quizFromTokenBtn}
                        </BitButton>

                        <BitButton
                          variant="default"
                          size="sm"
                          onClick={() =>
                            void handleCopyChallenge(checkData.snapshot.topPoolAddress!)
                          }
                        >
                          {copiedChallenge ? t.copiedChallengeBtn : t.copyChallengeBtn}
                        </BitButton>

                        <BitButton
                          variant="warning"
                          size="sm"
                          onClick={() =>
                            void handleCopyBlink(checkData.snapshot.topPoolAddress!)
                          }
                        >
                          {copiedBlink ? t.copiedBlinkBtn : t.copyBlinkBtn}
                        </BitButton>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-between lg:col-span-5">
                    <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
                      <span>{t.chartTitle}</span>
                      <span>
                        24h: $
                        {Math.round(checkData.snapshot.volume24hUsd).toLocaleString('en-US')}
                      </span>
                    </div>
                    <SparklineChart
                      points={checkData.snapshot.sparkline24h}
                      positive={checkData.snapshot.change24hPct >= 0}
                      emptyLabel={t.chartNoData}
                    />
                  </div>
                </div>
              </BitCard>

              {/* Tokenized Stock (RWA) Reference Spread Card */}
              {checkData.rwaReference && (
                <BitCard
                  title={`📈 ${t.rwaCardTitle} (${checkData.rwaReference.underlyingTicker})`}
                  tone="primary"
                  className="mb-6 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <div>
                        <span className="text-muted">{t.rwaDexPriceLabel}: </span>
                        <strong className="text-ink">
                          {formatFiat(checkData.rwaReference.dexPriceUsd, currency, rates)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-muted">{t.rwaRefPriceLabel}: </span>
                        <strong className="text-ink">
                          {formatFiat(
                            checkData.rwaReference.referencePriceUsd,
                            currency,
                            rates,
                          )}
                        </strong>
                      </div>
                      <div>
                        <span className="text-muted">{t.rwaSpreadLabel}: </span>
                        <strong className="text-ink">
                          {checkData.rwaReference.spreadPct >= 0 ? '+' : ''}
                          {checkData.rwaReference.spreadPct.toFixed(2)}%
                        </strong>
                      </div>
                    </div>

                    <BitBadge
                      tone={
                        checkData.rwaReference.spreadStatus === 'tight'
                          ? 'success'
                          : checkData.rwaReference.spreadStatus === 'moderate'
                            ? 'warning'
                            : 'danger'
                      }
                    >
                      {checkData.rwaReference.spreadStatus === 'tight'
                        ? '🟢 '
                        : checkData.rwaReference.spreadStatus === 'moderate'
                          ? '🟡 '
                          : '🔴 '}
                      {t.rwaSpreadLabels[checkData.rwaReference.spreadStatus]}
                    </BitBadge>
                  </div>
                  <p className="mt-2 text-[11px] text-muted">
                    {checkData.rwaReference.issuer} · {t.rwaSpreadHint}
                  </p>
                </BitCard>
              )}

              {/* Tab 1 Step 3: 6 Plain-Language Safety Cards + Quick Calculator */}
              <section className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                  {checkData.report.checks.map((item) => {
                    const copy = t.cards[item.id];
                    const desc =
                      item.status === 'safe'
                        ? copy.descSafe
                        : item.status === 'caution'
                          ? copy.descWarn
                          : copy.descDanger;

                    return (
                      <BitCard
                        key={item.id}
                        tone={item.status === 'danger' ? 'danger' : 'default'}
                        className="p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-bold text-ink">
                            {copy.title}
                          </span>
                          <BitBadge
                            tone={signalToTone(item.status)}
                            className="shrink-0"
                          >
                            {signalDot(item.status)} {item.metricValue}
                          </BitBadge>
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-muted">
                          {desc}
                        </p>
                        {item.id === 'authorities' &&
                          checkData.authorities.isKnownWrappedAsset && (
                            <p className="mt-2 border-t border-line-dim/60 pt-1.5 text-[11px] text-accent">
                              ℹ️ {t.wrappedAssetNote}
                            </p>
                          )}
                        {item.id === 'authorities' &&
                          checkData.authorities.isKnownStablecoin && (
                            <p className="mt-2 border-t border-line-dim/60 pt-1.5 text-[11px] text-accent">
                              ℹ️ {t.stablecoinNote}
                            </p>
                          )}
                        {item.id === 'authorities' &&
                          checkData.authorities.isKnownTokenizedStock && (
                            <p className="mt-2 border-t border-line-dim/60 pt-1.5 text-[11px] text-accent">
                              ℹ️ {t.tokenizedStockNote}
                            </p>
                          )}
                      </BitCard>
                    );
                  })}
                </div>

                <BitCard
                  title={t.calculatorTitle}
                  tone="primary"
                  className="p-5 lg:col-span-5"
                >
                  <p className="text-xs text-muted">{t.calculatorDesc}</p>

                  <div className="mt-4">
                    <label
                      htmlFor="companion-spend-input"
                      className="mb-1.5 block text-xs text-muted"
                    >
                      {t.calculatorInputLabel} ({currency})
                    </label>
                    <div className="flex items-center gap-2">
                      <BitInput
                        id="companion-spend-input"
                        name="spendAmount"
                        type="number"
                        min="0"
                        step="any"
                        value={spendInput}
                        onChange={(e) => setSpendInput(e.target.value)}
                        wrapperClassName="flex-1"
                        className="text-base font-bold"
                      />
                      <span className="font-arcade text-xs text-amber">{currency}</span>
                    </div>
                  </div>

                  {buyEstimate && (
                    <BitAlert tone="default" className="mt-4">
                      <div className="text-xs text-muted">{t.calculatorOutputLabel}</div>
                      <div className="mt-1 text-2xl font-bold text-accent">
                        {buyEstimate.estimatedTokens >= 1000
                          ? buyEstimate.estimatedTokens.toLocaleString('en-US', {
                              maximumFractionDigits: 1,
                            })
                          : buyEstimate.estimatedTokens >= 1
                            ? buyEstimate.estimatedTokens.toFixed(3)
                            : buyEstimate.estimatedTokens.toPrecision(4)}{' '}
                        <span className="text-sm text-ink">{checkData.snapshot.symbol}</span>
                      </div>
                      <div className="mt-2 text-xs text-muted">
                        {t.calculatorImpactPrefix}{' '}
                        <span
                          className={
                            buyEstimate.impactLevel === 'low'
                              ? 'text-accent'
                              : buyEstimate.impactLevel === 'medium'
                                ? 'text-amber'
                                : 'text-danger'
                          }
                        >
                          {t.impactLabels[buyEstimate.impactLevel]}
                        </span>
                      </div>
                    </BitAlert>
                  )}
                </BitCard>
              </section>

              {/* Raw Evidence & CoinGecko API Provenance Drawer */}
              <section className="mb-6">
                <BitButton
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowEvidence((prev) => !prev)}
                >
                  {showEvidence ? t.evidenceToggleHide : t.evidenceToggleShow}
                </BitButton>

                {showEvidence && (
                  <BitCard
                    title={t.evidenceHeading}
                    tone="default"
                    className="mt-3 p-4 text-xs"
                  >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 text-muted">
                      <div>
                        <span className="text-ink font-bold">Source:</span>{' '}
                        {sourceBadgeText(checkData.snapshot.dataSource)}
                      </div>
                      <div>
                        <span className="text-ink font-bold">Checked At:</span>{' '}
                        {checkData.checkedAt}
                      </div>
                      <div>
                        <span className="text-ink font-bold">DEX / Pool:</span>{' '}
                        {checkData.snapshot.topDexName}{' '}
                        {checkData.snapshot.topPoolAddress
                          ? `(${checkData.snapshot.topPoolAddress.slice(0, 6)}..${checkData.snapshot.topPoolAddress.slice(-4)})`
                          : ''}
                      </div>
                      <div className="break-all sm:col-span-2 lg:col-span-3">
                        <span className="text-ink font-bold">Mint:</span>{' '}
                        <code>{checkData.snapshot.mint}</code>
                      </div>
                      <div>
                        <span className="text-ink font-bold">Pool TVL (USD):</span>{' '}
                        ${Math.round(checkData.snapshot.poolTvlUsd).toLocaleString('en-US')}
                      </div>
                      <div>
                        <span className="text-ink font-bold">Pool Age:</span>{' '}
                        {checkData.snapshot.poolAgeDays !== null
                          ? `${checkData.snapshot.poolAgeDays.toFixed(1)}d`
                          : 'N/A'}
                      </div>
                      <div>
                        <span className="text-ink font-bold">24h Buys / Sells:</span>{' '}
                        {checkData.snapshot.buys24h} / {checkData.snapshot.sells24h}
                      </div>
                      <div>
                        <span className="text-ink font-bold">Mint Authority:</span>{' '}
                        {checkData.authorities.mintAuthority
                          ? `${checkData.authorities.mintAuthority.slice(0, 6)}..${checkData.authorities.mintAuthority.slice(-4)}${
                              checkData.authorities.isKnownWrappedAsset
                                ? ' (Canonical Wrapped)'
                                : checkData.authorities.isKnownStablecoin
                                  ? ' (Canonical Stablecoin)'
                                  : ''
                            }`
                          : 'null (Revoked)'}
                      </div>
                      <div>
                        <span className="text-ink font-bold">Freeze Authority:</span>{' '}
                        {checkData.authorities.freezeAuthority
                          ? `${checkData.authorities.freezeAuthority.slice(0, 6)}..${checkData.authorities.freezeAuthority.slice(-4)}`
                          : 'null (Revoked)'}
                      </div>
                      <div>
                        <span className="text-ink font-bold">GT Score / Holders / 4h DD:</span>{' '}
                        {checkData.forensicsExtra
                          ? `${checkData.forensicsExtra.gtScore !== null ? checkData.forensicsExtra.gtScore.toFixed(1) : 'N/A'} / Top1 ${
                              checkData.forensicsExtra.topNonPoolHolderPct !== null
                                ? `${checkData.forensicsExtra.topNonPoolHolderPct.toFixed(1)}%`
                                : 'N/A'
                            } / -${checkData.forensicsExtra.peakDrawdown4hPct.toFixed(1)}% (${checkData.forensicsExtra.sampledTradesCount} trades)`
                          : 'N/A'}
                      </div>
                    </div>

                    <div className="mt-3 border-t border-line-dim/60 pt-2.5 text-[11px] text-muted">
                      <div className="font-bold text-ink">
                        {t.evidenceEndpointsLabel}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1.5 font-mono">
                        <span>/simple/price</span> ·{' '}
                        <span>/onchain/networks/solana/tokens/&#123;mint&#125;</span> ·{' '}
                        <span>/tokens/&#123;mint&#125;/pools</span> ·{' '}
                        <span>/tokens/&#123;mint&#125;/info</span> ·{' '}
                        <span>/tokens/&#123;mint&#125;/top_holders</span> ·{' '}
                        <span>/pools/&#123;pool&#125;/ohlcv</span> ·{' '}
                        <span>/pools/&#123;pool&#125;/trades</span> ·{' '}
                        <span>Solana Mainnet RPC getAccountInfo</span>
                      </div>
                    </div>
                  </BitCard>
                )}
              </section>
            </>
          )}
        </>
      )}

      {/* Attribution & Disclaimer Footer */}
      <footer className="space-y-1.5 border-t-2 border-line-dim pt-4 text-center text-xs text-muted">
        <p className="text-[11px] leading-relaxed text-muted">{t.scoreDisclaimer}</p>
        <CoinGeckoAttribution
          locale={locale}
          prefix={t.attributionPrefix}
          align="center"
          className="text-xs"
        />
      </footer>
    </div>
  );
}
