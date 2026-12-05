'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  COMPANION_PRESET_TOKENS,
  type DataSourceMode,
  type FiatCurrency,
  type MarketPulse,
  type MintAuthorityInfo,
  type TokenOnchainSnapshot,
  WRAPPED_SOL_MINT,
} from '@/lib/coingecko';
import { getCompanionMessages } from '@/lib/i18n/companionMessages';
import { estimateQuickBuy, type TokenSafetyReport } from '@/lib/tokenSafety';
import { useLanguage } from '../i18n/LanguageProvider';
import { SparklineChart } from './SparklineChart';

interface CheckPayload {
  snapshot: TokenOnchainSnapshot;
  authorities: MintAuthorityInfo;
  report: TokenSafetyReport;
  rates: Record<FiatCurrency, number>;
  checkedAt: string;
}

function formatFiat(usd: number, currency: FiatCurrency, rates: Record<FiatCurrency, number>): string {
  const val = usd * (rates[currency] || 1);
  const symbol = currency === 'JPY' ? '¥' : currency === 'EUR' ? '€' : '$';
  if (val === 0) return `${symbol}0`;
  if (currency === 'JPY') {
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

function signalColors(signal: 'safe' | 'caution' | 'danger'): string {
  if (signal === 'safe') return 'border-accent bg-accent/10 text-accent';
  if (signal === 'caution') return 'border-amber bg-amber/10 text-amber';
  return 'border-danger bg-danger/10 text-danger';
}

function signalDot(signal: 'safe' | 'caution' | 'danger'): string {
  if (signal === 'safe') return '🟢';
  if (signal === 'caution') return '🟡';
  return '🔴';
}

export function CompanionClient({ initialMint }: { initialMint?: string }) {
  const { locale } = useLanguage();
  const t = getCompanionMessages(locale);

  const [currency, setCurrency] = useState<FiatCurrency>('USD');
  const [pulse, setPulse] = useState<MarketPulse | null>(null);
  const [pulseError, setPulseError] = useState<string | null>(null);

  const [mintInput, setMintInput] = useState<string>(initialMint || WRAPPED_SOL_MINT);
  const [activeMint, setActiveMint] = useState<string>(initialMint || WRAPPED_SOL_MINT);
  const [checkData, setCheckData] = useState<CheckPayload | null>(null);
  const [checkLoading, setCheckLoading] = useState<boolean>(true);
  const [checkError, setCheckError] = useState<string | null>(null);

  const [spendInput, setSpendInput] = useState<string>('100');

  const handleCurrencyChange = (next: FiatCurrency) => {
    setCurrency(next);
    if (next === 'JPY' && spendInput === '100') setSpendInput('10000');
    else if (next !== 'JPY' && spendInput === '10000') setSpendInput('100');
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
      setCheckData(json as CheckPayload);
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

  const rates: Record<FiatCurrency, number> =
    checkData?.rates ?? pulse?.rates ?? { USD: 1, JPY: 150, EUR: 0.92 };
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

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      {/* Top Banner: Market Mood & Currency Switch */}
      <section className="pixel-frame pixel-frame--accent mb-6 p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-arcade text-base tracking-wider text-ink sm:text-lg">
                {t.title}
              </h1>
              <span className="border border-accent/50 bg-accent/10 px-2 py-0.5 text-[11px] text-accent">
                {sourceBadgeText(dataSource)}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-muted">{t.subtitle}</p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            {(['USD', 'JPY', 'EUR'] as const).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => handleCurrencyChange(cur)}
                className={`border px-3 py-1.5 font-arcade text-[10px] transition cursor-pointer ${
                  currency === cur
                    ? 'border-accent bg-accent text-[#06281a] font-bold'
                    : 'border-line bg-bg/70 text-muted hover:text-ink'
                }`}
              >
                {cur}
              </button>
            ))}
          </div>
        </div>

        {/* Market Pulse Speech Bubble */}
        <div className="mt-4 flex flex-col gap-3 border-t border-line/60 pt-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="pet-screen flex h-12 w-12 shrink-0 items-center justify-center border-2 border-line text-2xl">
              {moodEmoji}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-arcade text-[10px] text-amber">
                  {moodInfo.badge}
                </span>
                {pulse && pulse.solPriceUsd > 0 && (
                  <span className="text-xs text-ink">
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
              </div>
              <p className="mt-0.5 text-xs text-muted">
                {pulseError ? t.loadingPulse : moodInfo.bubble}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Step 1: Search & 1-Tap Presets + Trending */}
      <section className="pixel-frame mb-6 p-5">
        <label className="mb-2 block text-xs font-bold tracking-wider text-accent">
          {t.searchLabel}
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runTokenCheck(mintInput);
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={mintInput}
            onChange={(e) => setMintInput(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="flex-1 border-2 border-line bg-bg px-3 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            disabled={checkLoading}
            className="pixel-btn px-5 py-2 text-xs tracking-wider"
          >
            {t.searchBtn}
          </button>
        </form>

        <div className="mt-4">
          <div className="mb-1.5 text-[11px] text-muted">{t.presetsHeading}</div>
          <div className="flex flex-wrap gap-2">
            {COMPANION_PRESET_TOKENS.map((tok) => (
              <button
                key={tok.mint}
                type="button"
                onClick={() => void runTokenCheck(tok.mint)}
                className={`border px-3 py-1 text-xs transition cursor-pointer ${
                  activeMint === tok.mint
                    ? 'border-accent bg-accent/15 text-accent font-bold'
                    : 'border-line bg-bg/70 text-ink hover:border-accent/60'
                }`}
              >
                {tok.symbol}
              </button>
            ))}
          </div>
        </div>

        {pulse && pulse.trendingTokens.length > 0 && (
          <div className="mt-4 border-t border-line/50 pt-3">
            <div className="mb-1.5 text-[11px] text-muted">{t.trendingHeading}</div>
            <div className="flex flex-wrap gap-2">
              {pulse.trendingTokens.map((tr) => (
                <button
                  key={tr.mint}
                  type="button"
                  onClick={() => void runTokenCheck(tr.mint)}
                  className={`flex items-center gap-1.5 border px-2.5 py-1 text-xs transition cursor-pointer ${
                    activeMint === tr.mint
                      ? 'border-accent bg-accent/15 text-accent'
                      : 'border-line bg-surface-2 text-ink hover:border-accent/60'
                  }`}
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
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {checkError && (
        <div className="pixel-frame mb-6 border-danger p-4 text-sm text-danger">
          {checkError}
        </div>
      )}

      {checkLoading && (
        <div className="pixel-frame mb-6 p-8 text-center text-sm text-muted">
          {t.loadingCheck}
        </div>
      )}

      {!checkLoading && checkData && (
        <>
          {/* Step 2: 3-Color Signal + Avatar Advice + 24h Sparkline */}
          <section className="pixel-frame mb-6 p-5">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-3">
                  {checkData.snapshot.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={checkData.snapshot.imageUrl}
                      alt={checkData.snapshot.symbol}
                      className="h-11 w-11 border-2 border-line object-cover"
                    />
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-ink">
                        {checkData.snapshot.name} ({checkData.snapshot.symbol})
                      </h2>
                    </div>
                    <div className="text-sm text-muted">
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
                          · Top Pool: {checkData.snapshot.topDexName}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div
                  className={`mt-4 border-2 p-4 ${signalColors(checkData.report.overall)}`}
                >
                  <div className="flex items-center gap-2 font-arcade text-xs">
                    <span>{signalDot(checkData.report.overall)}</span>
                    <span>{t.signalHeadlines[checkData.report.overall].label}</span>
                  </div>
                  <p className="mt-2 text-sm text-ink">
                    {t.signalHeadlines[checkData.report.overall].advice}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between lg:col-span-5">
                <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
                  <span>{t.chartTitle}</span>
                  <span>
                    24h Vol: $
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
          </section>

          {/* Step 3: 4 Plain-English Safety Cards + Beginner Quick Calculator */}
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
                  <div
                    key={item.id}
                    className={`pixel-frame p-4 ${
                      item.status === 'danger' ? 'border-danger/80' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-muted">
                        {copy.title}
                      </span>
                      <span
                        className={`border px-2 py-0.5 text-[11px] font-bold ${signalColors(
                          item.status,
                        )}`}
                      >
                        {signalDot(item.status)} {item.metricValue}
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-ink/90">
                      {desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="pixel-frame p-5 lg:col-span-5">
              <h3 className="font-arcade text-xs tracking-wider text-accent">
                {t.calculatorTitle}
              </h3>
              <p className="mt-1.5 text-xs text-muted">{t.calculatorDesc}</p>

              <div className="mt-4">
                <label className="mb-1 block text-xs text-muted">
                  {t.calculatorInputLabel} ({currency})
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={spendInput}
                    onChange={(e) => setSpendInput(e.target.value)}
                    className="w-full border-2 border-line bg-bg px-3 py-2 text-base font-bold text-ink focus:border-accent focus:outline-none"
                  />
                  <span className="font-arcade text-xs text-muted">{currency}</span>
                </div>
              </div>

              {buyEstimate && (
                <div className="mt-4 border-2 border-line bg-bg/70 p-4">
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
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* Attribution Footer */}
      <footer className="border-t border-line/60 pt-4 text-center text-xs text-muted">
        {t.attributionPrefix}{' '}
        <a
          href="https://www.geckoterminal.com?utm_source=solavatar&utm_medium=referral"
          target="_blank"
          rel="noreferrer"
          className="text-accent underline hover:opacity-80"
        >
          GeckoTerminal
        </a>{' '}
        &amp;{' '}
        <a
          href="https://www.coingecko.com/en/api?utm_source=solavatar&utm_medium=referral"
          target="_blank"
          rel="noreferrer"
          className="text-accent underline hover:opacity-80"
        >
          Powered by CoinGecko API
        </a>
      </footer>
    </div>
  );
}
