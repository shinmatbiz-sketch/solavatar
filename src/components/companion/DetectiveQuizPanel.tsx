'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  buildWordleShareText,
  type CaseOutcome,
  getDetectiveDictionary,
  getLocalizedRevealCopy,
} from '@/lib/detective/messages';
import { scoreInvestigation } from '@/lib/detective/forensicsEngine';
import {
  applyCaseResult,
  applyDailyClear,
  EMPTY_DETECTIVE_STATS,
  loadDetectiveStats,
  saveDetectiveStats,
} from '@/lib/detective/storage';
import type {
  CaseFile,
  DailyCasesResponse,
  LocalDetectiveStats,
  VerdictType,
} from '@/lib/detective/types';
import { formatFriendlyApiError, type DataSourceMode } from '@/lib/coingecko';
import { useLanguage } from '../i18n/LanguageProvider';
import {
  BitAlert,
  BitBadge,
  type BitBadgeTone,
  BitButton,
  BitCard,
  BitHealthBar,
  BitInput,
  BitLinkButton,
  BitTabButton,
} from '../ui/8bit';
import { EvidenceChart } from './EvidenceChart';
import { SuspectProfilePanel } from './SuspectProfilePanel';
import { TradeFlowPanel } from './TradeFlowPanel';

type ClueTab = 'chart' | 'trades' | 'suspect';

const CASE_TIMER_SECONDS = 60;
const SAMPLE_SOLANA_POOL = 'Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE';
const SOLANA_ADDR_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

const VERDICT_ORDER: VerdictType[] = [
  'FRESH_POOL_RUG',
  'WHALE_DUMP',
  'AUTHORITY_TRAP',
  'INNOCENT_DIP',
];

function getOutcomeKey(targetMode: 'daily' | 'custom', caseId: string): string {
  return `${targetMode}:${caseId}`;
}

function formatCompactUsd(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '$0';
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

function formatAge(
  hours: number | null,
  hoursUnit: string,
  daysUnit: string,
  unknownText: string,
): string {
  if (hours === null || !Number.isFinite(hours)) return unknownText;
  if (hours >= 48) return `${Math.floor(hours / 24)}${daysUnit}`;
  if (hours >= 1) return `${hours.toFixed(1)}${hoursUnit}`;
  return `${Math.max(1, Math.round(hours * 60))}m`;
}

function formatRevealedPrice(priceUsd: number): string {
  if (!Number.isFinite(priceUsd) || priceUsd <= 0) return '$0.00';
  if (priceUsd >= 100) return `$${priceUsd.toFixed(2)}`;
  if (priceUsd >= 1) return `$${priceUsd.toFixed(3)}`;
  if (priceUsd >= 0.001) return `$${priceUsd.toFixed(5)}`;
  return `$${priceUsd.toExponential(2)}`;
}

function verdictTone(verdict: VerdictType): BitBadgeTone {
  switch (verdict) {
    case 'FRESH_POOL_RUG':
      return 'danger';
    case 'WHALE_DUMP':
      return 'warning';
    case 'AUTHORITY_TRAP':
      return 'primary';
    case 'INNOCENT_DIP':
      return 'success';
  }
}

interface DetectiveQuizPanelProps {
  initialPool?: string;
  onClearInitialPool?: () => void;
  onInspectMint?: (mint: string) => void;
}

export function DetectiveQuizPanel({
  initialPool,
  onClearInitialPool,
  onInspectMint,
}: DetectiveQuizPanelProps) {
  const { locale } = useLanguage();
  const dict = getDetectiveDictionary(locale);

  const [stats, setStats] = useState<LocalDetectiveStats>(EMPTY_DETECTIVE_STATS);
  const [dailyData, setDailyData] = useState<DailyCasesResponse | null>(null);
  const [dailyLoading, setDailyLoading] = useState<boolean>(true);
  const [dailyError, setDailyError] = useState<string | null>(null);

  const [mode, setMode] = useState<'daily' | 'custom'>('daily');
  const [customData, setCustomData] = useState<{
    dataSource: DataSourceMode;
    caseFile: CaseFile;
  } | null>(null);
  const [customInput, setCustomInput] = useState<string>(initialPool || '');
  const [customLoading, setCustomLoading] = useState<boolean>(false);
  const [customError, setCustomError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<ClueTab>('chart');
  const [secondsLeft, setSecondsLeft] = useState<number>(CASE_TIMER_SECONDS);
  const [paused, setPaused] = useState<boolean>(false);
  const [outcomes, setOutcomes] = useState<Record<string, CaseOutcome>>({});
  const [showReport, setShowReport] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [copiedChallenge, setCopiedChallenge] = useState<boolean>(false);
  const [copiedBlink, setCopiedBlink] = useState<boolean>(false);

  const fetchDailyCases = useCallback(async (backgroundOnly = false) => {
    setDailyLoading(true);
    setDailyError(null);
    try {
      const res = await fetch('/api/companion/cases/daily', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = (await res.json()) as DailyCasesResponse;
      setDailyData(json);
      if (!backgroundOnly) {
        setCurrentIndex(0);
        setActiveTab('chart');
        setSecondsLeft(CASE_TIMER_SECONDS);
        setPaused(false);
        setOutcomes({});
        setShowReport(false);
      }
    } catch (err) {
      setDailyError(err instanceof Error ? err.message : 'Failed to load daily cases');
    } finally {
      setDailyLoading(false);
    }
  }, []);

  const investigateCustomPool = useCallback(async (poolAddress: string) => {
    const clean = poolAddress.trim();
    if (!clean) return;
    setCustomLoading(true);
    setCustomError(null);
    try {
      const res = await fetch(`/api/companion/cases/${encodeURIComponent(clean)}`, {
        cache: 'no-store',
      });
      const payload = (await res.json()) as {
        error?: string;
        dataSource?: DataSourceMode;
        caseFile?: CaseFile;
      };
      if (!res.ok || !payload.caseFile) {
        throw new Error(payload.error || `HTTP ${res.status}`);
      }
      setCustomData({
        dataSource: payload.dataSource ?? 'public',
        caseFile: payload.caseFile,
      });
      const customKey = getOutcomeKey('custom', payload.caseFile.caseId);
      setOutcomes((prev) => {
        if (!(customKey in prev)) return prev;
        const next = { ...prev };
        delete next[customKey];
        return next;
      });
      setMode('custom');
      setShowReport(false);
      setActiveTab('chart');
      setSecondsLeft(CASE_TIMER_SECONDS);
      setPaused(false);
    } catch (err) {
      setCustomError(
        err instanceof Error ? err.message : 'Failed to inspect Solana pool',
      );
    } finally {
      setCustomLoading(false);
    }
  }, []);

  // Load saved detective stats + daily cases asynchronously on initial mount
  useEffect(() => {
    const hasCustom = Boolean(initialPool && SOLANA_ADDR_RE.test(initialPool.trim()));
    void Promise.resolve().then(() => {
      setStats(loadDetectiveStats());
      void fetchDailyCases(hasCustom);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-open custom pool when navigated via ?pool=... or Tab 1 handoff
  useEffect(() => {
    const clean = initialPool?.trim() || '';
    if (!clean || !SOLANA_ADDR_RE.test(clean)) return;
    void Promise.resolve().then(() => {
      setCustomInput(clean);
      void investigateCustomPool(clean);
    });
  }, [initialPool, investigateCustomPool]);

  const currentCase: CaseFile | null =
    mode === 'custom'
      ? (customData?.caseFile ?? null)
      : (dailyData?.cases[currentIndex] ?? null);

  const activeDataSource: DataSourceMode =
    mode === 'custom'
      ? (customData?.dataSource ?? 'public')
      : (dailyData?.dataSource ?? 'public');

  const currentOutcome: CaseOutcome | null = currentCase
    ? (outcomes[getOutcomeKey(mode, currentCase.caseId)] ?? null)
    : null;
  const revealed = currentOutcome !== null;
  const localizedReveal = currentCase
    ? getLocalizedRevealCopy(currentCase, locale)
    : null;

  const resolveCase = useCallback(
    (pickedVerdict: VerdictType | null, remainingSec: number) => {
      if (!currentCase) return;
      const isCorrect =
        pickedVerdict !== null && pickedVerdict === currentCase.reveal.verdict;
      const scored = scoreInvestigation(isCorrect, remainingSec);
      const outcome: CaseOutcome = {
        caseFile: currentCase,
        pickedVerdict,
        isCorrect,
        secondsRemaining: remainingSec,
        points: scored.points,
        rank: scored.rank,
      };
      const targetKey = getOutcomeKey(mode, currentCase.caseId);

      setOutcomes((prev) => {
        const nextOutcomes = {
          ...prev,
          [targetKey]: outcome,
        };
        let nextStats = applyCaseResult(loadDetectiveStats(), isCorrect);
        if (mode === 'daily' && dailyData && dailyData.cases.length > 0) {
          const allSolvedOrDone = dailyData.cases.every(
            (c) => Boolean(nextOutcomes[getOutcomeKey('daily', c.caseId)]),
          );
          if (allSolvedOrDone) {
            const dailyTotal = dailyData.cases.reduce(
              (sum, c) =>
                sum + (nextOutcomes[getOutcomeKey('daily', c.caseId)]?.points ?? 0),
              0,
            );
            nextStats = applyDailyClear(nextStats, dailyData.dateKey, dailyTotal);
          }
        }
        saveDetectiveStats(nextStats);
        setStats(nextStats);
        return nextOutcomes;
      });
      setPaused(false);
    },
    [currentCase, mode, dailyData],
  );

  // Asynchronous 1-second timer loop
  useEffect(() => {
    const isActiveLoading = mode === 'daily' ? dailyLoading : customLoading;
    if (isActiveLoading || !currentCase || revealed || paused || showReport) {
      return;
    }

    const timerId = window.setTimeout(() => {
      if (secondsLeft <= 1) {
        setSecondsLeft(0);
        resolveCase(null, 0);
      } else {
        setSecondsLeft(secondsLeft - 1);
      }
    }, 1000);

    return () => window.clearTimeout(timerId);
  }, [
    mode,
    dailyLoading,
    customLoading,
    currentCase,
    revealed,
    paused,
    showReport,
    secondsLeft,
    resolveCase,
  ]);

  // Keyboard shortcuts [1]/[2]/[3] and [Space]
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === '1') setActiveTab('chart');
      else if (e.key === '2') setActiveTab('trades');
      else if (e.key === '3') setActiveTab('suspect');
      else if (e.key === ' ' && !revealed && !showReport && currentCase) {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [revealed, showReport, currentCase]);

  const handleNextCase = () => {
    if (!dailyData) return;
    if (currentIndex < dailyData.cases.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setActiveTab('chart');
      setSecondsLeft(CASE_TIMER_SECONDS);
      setPaused(false);
    } else {
      setShowReport(true);
    }
  };

  const handleSelectDailyCaseTab = (idx: number) => {
    if (!dailyData || idx < 0 || idx >= dailyData.cases.length) return;
    onClearInitialPool?.();
    setMode('daily');
    setShowReport(false);
    setCurrentIndex(idx);
    setActiveTab('chart');
    setSecondsLeft(CASE_TIMER_SECONDS);
    setPaused(false);
  };

  const handleReplayDaily = () => {
    if (!dailyData) return;
    onClearInitialPool?.();
    setMode('daily');
    setOutcomes((prev) => {
      const next: Record<string, CaseOutcome> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!k.startsWith('daily:')) next[k] = v;
      }
      return next;
    });
    setCurrentIndex(0);
    setActiveTab('chart');
    setSecondsLeft(CASE_TIMER_SECONDS);
    setPaused(false);
    setShowReport(false);
    setCopiedShare(false);
  };

  const handleReturnToDaily = () => {
    onClearInitialPool?.();
    setMode('daily');
    setCustomError(null);
    setShowReport(false);
    setActiveTab('chart');
    setSecondsLeft(CASE_TIMER_SECONDS);
    setPaused(false);
  };

  const dailyOutcomes: CaseOutcome[] = dailyData
    ? dailyData.cases
        .map((c) => outcomes[getOutcomeKey('daily', c.caseId)])
        .filter((o): o is CaseOutcome => Boolean(o))
    : [];

  const totalDailyScore = dailyOutcomes.reduce((sum, item) => sum + item.points, 0);
  const dailySolvedCount = dailyOutcomes.filter((item) => item.isCorrect).length;

  const handleCopyShare = async () => {
    if (!dailyData || dailyOutcomes.length === 0) return;
    const text = buildWordleShareText(dailyData.dateKey, dailyOutcomes);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      setCopiedShare(false);
    }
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

  const timerUrgent = !revealed && secondsLeft <= 15 && secondsLeft > 0;
  const activeLoading = mode === 'daily' ? dailyLoading : customLoading;

  return (
    <div className="space-y-6">
      {/* Top Quiz Header & Local Detective Score Strip */}
      <BitCard title={dict.quizTitle} tone="primary" className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <BitBadge tone="primary">
                {mode === 'custom' ? dict.customModeBadge : dict.dailyModeBadge}
              </BitBadge>
              {dailyData && <BitBadge tone="default">{dailyData.dateKey}</BitBadge>}
              <BitBadge tone="success">{dict.dataSourceLabels[activeDataSource]}</BitBadge>
            </div>
            <p className="mt-2.5 text-xs text-muted">{dict.quizSubtitle}</p>
          </div>

          {/* Local Detective Stats (NES.css Pixel Trophy & Coin Icons) */}
          <BitAlert tone="default" className="text-xs tabular-nums">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-ink">
                <i className="nes-icon trophy is-small" aria-hidden="true" />
                {dict.statsSolvedLabel}:{' '}
                <strong className="text-accent">
                  {stats.totalSolved}/{stats.totalPlayed}
                </strong>
              </span>
              <span className="text-line-dim">|</span>
              <span className="inline-flex items-center gap-1.5 text-ink">
                <i className="nes-icon coin is-small" aria-hidden="true" />
                {dict.statsBestLabel}:{' '}
                <strong className="text-amber">{stats.bestDailyScore}</strong>
              </span>
              <span className="text-line-dim">|</span>
              <span className="text-ink">
                {dict.statsStreakLabel}:{' '}
                <strong className="text-primary">{stats.currentStreak}d</strong>
              </span>
            </div>
          </BitAlert>
        </div>

        {/* Plain-language How-to-Play Bar */}
        <BitAlert tone="warning" className="mt-3 text-xs">
          {dict.howToPlayText}
        </BitAlert>
      </BitCard>

      {/* Daily Quest Log Progress Stepper */}
      {mode === 'daily' && dailyData && (
        <BitCard className="px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {dailyData.cases.map((c, idx) => {
                const done = outcomes[getOutcomeKey('daily', c.caseId)];
                const isActive = !showReport && idx === currentIndex;
                return (
                  <BitButton
                    key={c.caseId}
                    size="xs"
                    variant={
                      isActive
                        ? 'primary'
                        : done
                          ? done.isCorrect
                            ? 'success'
                            : 'danger'
                          : 'default'
                    }
                    onClick={() => handleSelectDailyCaseTab(idx)}
                  >
                    {dict.caseWord} #{c.caseNumber}
                    {done ? (done.isCorrect ? ' ○' : ' ×') : ''}
                  </BitButton>
                );
              })}
            </div>

            <div className="flex items-center gap-3 text-xs tabular-nums">
              <span className="text-muted">
                {dict.totalScoreLabel}:{' '}
                <strong className="text-amber">{totalDailyScore}</strong>
              </span>
              {dailyOutcomes.length === dailyData.cases.length && (
                <BitButton
                  size="xs"
                  variant="warning"
                  onClick={() => setShowReport(true)}
                >
                  {dict.viewReportBtn}
                </BitButton>
              )}
            </div>
          </div>
        </BitCard>
      )}

      {/* Loading */}
      {activeLoading && (
        <BitCard className="p-8 text-center">
          <p className="text-sm text-accent">
            {mode === 'custom' ? dict.loadingCustom : dict.loadingDaily}
            <span className="loading-dot">.</span>
            <span className="loading-dot">.</span>
            <span className="loading-dot">.</span>
          </p>
        </BitCard>
      )}

      {/* Error */}
      {!dailyLoading && dailyError && mode === 'daily' && (
        <BitCard tone="danger" className="p-6 text-center">
          <p className="text-sm font-bold text-danger">{dict.loadErrorTitle}</p>
          <p className="mt-1 text-xs text-muted">
            {formatFriendlyApiError(dailyError, locale)}
          </p>
          <div className="mt-4">
            <BitButton variant="danger" onClick={() => void fetchDailyCases()}>
              {dict.retryBtn}
            </BitButton>
          </div>
        </BitCard>
      )}

      {/* Daily Report View */}
      {!dailyLoading && mode === 'daily' && showReport && dailyData && (
        <BitCard title={dict.dailyReportTitle} tone="accent" className="animate-declassify p-5">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-line-dim pb-4">
              <div>
                <span className="text-xs font-bold text-amber">{dailyData.dateKey}</span>
                <p className="mt-1 text-sm text-muted">{dict.dailyReportSubtitle}</p>
              </div>

              <div className="flex items-center gap-4 tabular-nums">
                <BitAlert tone="warning" className="text-center">
                  <div className="text-[11px] text-muted">{dict.totalScoreLabel}</div>
                  <div className="font-arcade text-lg text-amber">{totalDailyScore}</div>
                </BitAlert>
                <BitAlert tone="success" className="text-center">
                  <div className="text-[11px] text-muted">{dict.accuracyLabel}</div>
                  <div className="font-arcade text-lg text-accent">
                    {dailySolvedCount} / {dailyData.cases.length}
                  </div>
                </BitAlert>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {dailyData.cases.map((c) => {
                const outcome = outcomes[getOutcomeKey('daily', c.caseId)];
                const cardCopy = getLocalizedRevealCopy(c, locale);
                return (
                  <BitCard
                    key={c.caseId}
                    tone={outcome?.isCorrect ? 'accent' : 'danger'}
                    className="p-4"
                  >
                    <div className="flex h-full flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted">
                            {dict.caseWord} #{c.caseNumber}
                          </span>
                          <BitBadge tone={outcome?.isCorrect ? 'success' : 'danger'}>
                            +{outcome?.points ?? 0} PTS
                          </BitBadge>
                        </div>

                        <div className="text-sm font-bold text-ink">
                          {c.reveal.tokenSymbol} · {c.reveal.tokenName}
                        </div>
                        <BitBadge tone={verdictTone(c.reveal.verdict)}>
                          {dict.verdicts[c.reveal.verdict].label}
                        </BitBadge>
                        <p className="text-xs leading-relaxed text-muted">
                          {cardCopy.primaryReason}
                        </p>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-3 border-t-2 border-line-dim pt-3 text-xs">
                        <a
                          href={c.reveal.geckoTerminalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary underline"
                        >
                          GeckoTerminal
                        </a>
                        <a
                          href={c.reveal.solscanTokenUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-ink underline"
                        >
                          Solscan
                        </a>
                        {onInspectMint && (
                          <button
                            type="button"
                            onClick={() => onInspectMint(c.reveal.tokenMint)}
                            className="text-accent underline cursor-pointer"
                          >
                            {dict.openInTokenCheck}
                          </button>
                        )}
                      </div>
                    </div>
                  </BitCard>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <BitButton variant="primary" onClick={() => void handleCopyShare()}>
                {copiedShare ? dict.copiedShareBtn : dict.copyShareBtn}
              </BitButton>
              <BitButton variant="default" onClick={handleReplayDaily}>
                {dict.replayBtn}
              </BitButton>
            </div>
          </div>
        </BitCard>
      )}

      {/* Active Investigation Board */}
      {!activeLoading && !showReport && currentCase && (
        <div className="space-y-5">
          {/* Suspect Boss Header + 20-Segment 8bitcn RPG HealthBar Timer */}
          <BitCard tone={timerUrgent ? 'danger' : revealed ? 'accent' : 'default'} className="p-4 sm:p-5">
            <div className="mb-4">
              <BitHealthBar
                value={revealed ? CASE_TIMER_SECONDS : secondsLeft}
                max={CASE_TIMER_SECONDS}
                segments={20}
                autoColor={!revealed}
                tone={revealed ? 'success' : undefined}
                heightClass="h-4"
                label={dict.secondsLeft}
              />
            </div>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <BitBadge tone="default">
                    {dict.caseWord} #{currentCase.caseNumber}
                    {mode === 'daily' && dailyData
                      ? ` ${dict.ofWord} ${dailyData.cases.length}`
                      : ''}
                  </BitBadge>
                  <BitBadge tone="primary">{currentCase.codename}</BitBadge>
                  <BitBadge tone="default">
                    {dict.difficultyLabels[currentCase.difficulty]}
                  </BitBadge>
                  {mode === 'custom' && (
                    <BitButton
                      size="xs"
                      variant="warning"
                      onClick={handleReturnToDaily}
                    >
                      {dict.backToDailyBtn}
                    </BitButton>
                  )}
                </div>

                {!revealed ? (
                  <div>
                    <BitBadge tone="warning" className="text-sm">
                      🔒 {dict.redactedTitle}
                    </BitBadge>
                    <p className="mt-1.5 text-xs text-muted">{dict.redactedHint}</p>
                  </div>
                ) : (
                  <div className="animate-declassify flex flex-wrap items-center gap-3">
                    {currentCase.reveal.tokenImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={currentCase.reveal.tokenImageUrl}
                        alt={currentCase.reveal.tokenSymbol}
                        className="h-10 w-10 border-2 border-line bg-bg object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center border-2 border-line bg-bg text-sm font-bold text-accent">
                        {currentCase.reveal.tokenSymbol.slice(0, 2)}
                      </div>
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold text-ink">
                          {currentCase.reveal.tokenName} ({currentCase.reveal.tokenSymbol})
                        </span>
                        <BitBadge tone="success">{dict.declassifiedStamp}</BitBadge>
                      </div>
                      <div className="mt-0.5 text-xs text-muted">
                        {currentCase.reveal.poolName} ·{' '}
                        {formatRevealedPrice(currentCase.reveal.priceUsd)}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 60-Second RPG Clock Box */}
              <BitAlert
                tone={revealed ? 'success' : timerUrgent ? 'danger' : 'info'}
                className="shrink-0"
              >
                <div className="flex items-center gap-3">
                  <div className="min-w-24 tabular-nums">
                    <div className="text-[10px] uppercase text-muted">
                      {revealed
                        ? dict.caseResolved
                        : secondsLeft === 0
                          ? dict.timeExpired
                          : dict.secondsLeft}
                    </div>
                    <div
                      className={`mt-1 font-arcade text-xl ${
                        revealed
                          ? 'text-accent'
                          : timerUrgent
                            ? 'blink text-danger'
                            : 'text-ink'
                      }`}
                    >
                      {String(secondsLeft).padStart(2, '0')}s
                    </div>
                  </div>

                  {!revealed && (
                    <BitButton
                      size="xs"
                      variant="default"
                      onClick={() => setPaused((p) => !p)}
                    >
                      {paused ? dict.resumeTimer : dict.pauseTimer}
                    </BitButton>
                  )}
                </div>
              </BitAlert>
            </div>

            {/* Full-Width 8-bit Telemetry Status Table */}
            {(() => {
              const telemetryRows = [
                {
                  key: 'dex',
                  icon: '🏪',
                  label: dict.dexLabel,
                  value: currentCase.evidence.dexLabel,
                  toneClass: 'text-ink',
                },
                {
                  key: 'age',
                  icon: '🕒',
                  label: dict.poolAgeLabel,
                  value: formatAge(
                    currentCase.evidence.poolAgeHours,
                    dict.hoursUnit,
                    dict.daysUnit,
                    dict.unknownValue,
                  ),
                  toneClass:
                    currentCase.evidence.poolAgeHours !== null &&
                    currentCase.evidence.poolAgeHours < 24
                      ? 'text-amber'
                      : 'text-ink',
                },
                {
                  key: 'tvl',
                  icon: '💰',
                  label: dict.tvlLabel,
                  value: formatCompactUsd(currentCase.evidence.tvlUsd),
                  toneClass:
                    currentCase.evidence.tvlUsd < 25_000
                      ? 'text-danger'
                      : currentCase.evidence.tvlUsd < 100_000
                        ? 'text-amber'
                        : 'text-accent',
                },
                {
                  key: 'volume',
                  icon: '📊',
                  label: dict.volume24hLabel,
                  value: formatCompactUsd(currentCase.evidence.volume24hUsd),
                  toneClass: 'text-ink',
                },
                {
                  key: 'drawdown',
                  icon: '📉',
                  label: dict.peakDrawdownLabel,
                  value: `-${currentCase.evidence.peakDrawdown4hPct.toFixed(1)}%`,
                  toneClass:
                    currentCase.evidence.peakDrawdown4hPct >= 45
                      ? 'text-danger'
                      : currentCase.evidence.peakDrawdown4hPct >= 20
                        ? 'text-amber'
                        : 'text-accent',
                },
              ];

              return (
                <div className="mt-4 border-t-2 border-line-dim pt-4">
                  {/* Desktop / Tablet: 5-column full-width NES.css table */}
                  <div className="hidden sm:block">
                    <table className="nes-table is-bordered is-dark !m-0 w-full table-fixed text-left">
                      <thead>
                        <tr>
                          {telemetryRows.map((row) => (
                            <th
                              key={row.key}
                              className="px-3 py-2 text-xs font-normal text-muted"
                            >
                              <span className="mr-1.5" aria-hidden="true">
                                {row.icon}
                              </span>
                              <span>{row.label}</span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          {telemetryRows.map((row) => (
                            <td
                              key={row.key}
                              className={`px-3 py-2.5 text-base font-bold tabular-nums md:text-lg ${row.toneClass}`}
                            >
                              {row.value}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile: 2-column vertical NES.css table */}
                  <div className="sm:hidden">
                    <table className="nes-table is-bordered is-dark !m-0 w-full">
                      <tbody>
                        {telemetryRows.map((row) => (
                          <tr key={row.key}>
                            <th className="px-3 py-2 text-left text-xs font-normal text-muted">
                              <span className="mr-1.5" aria-hidden="true">
                                {row.icon}
                              </span>
                              <span>{row.label}</span>
                            </th>
                            <td
                              className={`px-3 py-2 text-right text-sm font-bold tabular-nums ${row.toneClass}`}
                            >
                              {row.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </BitCard>

          {/* Main 2-Column RPG Grid */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Left 7 cols: Neutral 3 Clue Tabs */}
            <BitCard className="p-4 lg:col-span-7">
              <div className="flex h-full flex-col">
                <div
                  className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                  role="tablist"
                  aria-label="Forensic Clue Tabs"
                >
                  <BitTabButton
                    active={activeTab === 'chart'}
                    size="xs"
                    onClick={() => setActiveTab('chart')}
                  >
                    {dict.tabChart}
                  </BitTabButton>
                  <BitTabButton
                    active={activeTab === 'trades'}
                    size="xs"
                    onClick={() => setActiveTab('trades')}
                  >
                    {dict.tabTrades}
                  </BitTabButton>
                  <BitTabButton
                    active={activeTab === 'suspect'}
                    size="xs"
                    onClick={() => setActiveTab('suspect')}
                  >
                    {dict.tabSuspect}
                  </BitTabButton>
                </div>

                <div className="flex-1">
                  {activeTab === 'chart' && (
                    <EvidenceChart
                      candles={currentCase.evidence.candles5m}
                      peakDrawdownPct={currentCase.evidence.peakDrawdown4hPct}
                      revealed={revealed}
                      dict={dict}
                    />
                  )}
                  {activeTab === 'trades' && (
                    <TradeFlowPanel
                      trades={currentCase.evidence.trades}
                      revealed={revealed}
                      dict={dict}
                    />
                  )}
                  {activeTab === 'suspect' && (
                    <SuspectProfilePanel
                      evidence={currentCase.evidence}
                      dict={dict}
                    />
                  )}
                </div>

                <p className="mt-4 border-t-2 border-line-dim pt-2.5 text-[11px] text-muted">
                  {dict.keyboardHint}
                </p>
              </div>
            </BitCard>

            {/* Right 5 cols: 4 Answers OR Reveal */}
            <BitCard className="p-4 lg:col-span-5">
              {!revealed ? (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-bold text-amber">
                      ▸ {dict.indictmentHeading}
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      {dict.indictmentSubheading}
                    </p>

                    <div className="mt-4 grid gap-3">
                      {VERDICT_ORDER.map((verdictKey) => {
                        const copy = dict.verdicts[verdictKey];
                        return (
                          <button
                            key={verdictKey}
                            type="button"
                            onClick={() => resolveCase(verdictKey, secondsLeft)}
                            className="relative mx-1 border-y-4 border-line-dim bg-bg p-3 text-left transition-colors hover:border-amber cursor-pointer"
                          >
                            <div className="relative z-[1] flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-ink">
                                ▸ {copy.label}
                              </span>
                              <BitBadge tone="warning">{copy.shortTag}</BitBadge>
                            </div>
                            <p className="relative z-[1] mt-1.5 text-xs leading-relaxed text-muted">
                              {copy.description}
                            </p>
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 -mx-1 border-x-4 border-inherit"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="animate-declassify flex h-full flex-col justify-between gap-4">
                  <div className="space-y-4">
                    {/* Result Banner */}
                    <BitAlert tone={currentOutcome.isCorrect ? 'success' : 'danger'}>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                            currentOutcome.isCorrect ? 'text-accent' : 'text-danger'
                          }`}
                        >
                          {currentOutcome.isCorrect && (
                            <i className="nes-icon star is-small" aria-hidden="true" />
                          )}
                          {currentOutcome.pickedVerdict === null
                            ? dict.verdictTimeout
                            : currentOutcome.isCorrect
                              ? dict.verdictCorrect
                              : dict.verdictWrong}
                        </span>
                        <BitBadge tone="warning">+{currentOutcome.points} PTS</BitBadge>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                        <div className="border-2 border-line-dim bg-surface p-2">
                          <div className="text-[10px] text-muted">
                            {dict.trueVerdictLabel}
                          </div>
                          <div className="mt-1">
                            <BitBadge tone={verdictTone(currentCase.reveal.verdict)}>
                              {dict.verdicts[currentCase.reveal.verdict].label}
                            </BitBadge>
                          </div>
                        </div>

                        <div className="border-2 border-line-dim bg-surface p-2">
                          <div className="text-[10px] text-muted">
                            {dict.yourPickLabel}
                          </div>
                          <div className="mt-1 text-xs font-bold text-ink">
                            {currentOutcome.pickedVerdict
                              ? dict.verdicts[currentOutcome.pickedVerdict].label
                              : dict.noPickLabel}
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 text-[11px] text-muted">
                        {dict.rankLabel}:{' '}
                        <strong className="text-primary">
                          {dict.rankLabels[currentOutcome.rank]}
                        </strong>
                      </div>
                    </BitAlert>

                    {/* Plain Language Finding & Safety Tip */}
                    <BitAlert tone="default">
                      <div className="space-y-3">
                        <div>
                          <h3 className="text-[11px] font-bold text-amber">
                            ▸ {dict.primaryReasonHeading}
                          </h3>
                          <p className="mt-1 text-sm leading-relaxed text-ink">
                            {localizedReveal?.primaryReason ?? currentCase.reveal.primaryReason}
                          </p>
                        </div>

                        {(localizedReveal?.secondarySignals ?? currentCase.reveal.secondarySignals)
                          .length > 0 && (
                          <div>
                            <h4 className="text-[11px] font-bold text-muted">
                              ▸ {dict.secondarySignalsHeading}
                            </h4>
                            <ul className="mt-1.5 space-y-1 text-xs text-ink">
                              {(
                                localizedReveal?.secondarySignals ??
                                currentCase.reveal.secondarySignals
                              ).map((sig, idx) => (
                                <li key={idx}>• {sig}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="border-2 border-accent bg-surface p-2.5">
                          <div className="text-[11px] font-bold text-accent">
                            💡 {dict.fieldLessonHeading}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-ink">
                            {localizedReveal?.lesson ?? currentCase.reveal.lesson}
                          </p>
                        </div>
                      </div>
                    </BitAlert>

                    {/* Links & Sharing */}
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <BitLinkButton
                        href={currentCase.reveal.geckoTerminalUrl}
                        external
                        target="_blank"
                        rel="noopener noreferrer"
                        size="xs"
                      >
                        {dict.openGeckoTerminal}
                      </BitLinkButton>
                      <BitLinkButton
                        href={currentCase.reveal.solscanTokenUrl}
                        external
                        target="_blank"
                        rel="noopener noreferrer"
                        size="xs"
                      >
                        {dict.openSolscan}
                      </BitLinkButton>
                    </div>

                    {onInspectMint && (
                      <BitButton
                        variant="success"
                        size="sm"
                        className="w-full"
                        onClick={() => onInspectMint(currentCase.reveal.tokenMint)}
                      >
                        🛡️ {dict.openInTokenCheck}
                      </BitButton>
                    )}

                    <div className="grid gap-2 sm:grid-cols-2">
                      <BitButton
                        size="xs"
                        onClick={() =>
                          void handleCopyChallenge(currentCase.reveal.poolAddress)
                        }
                      >
                        {copiedChallenge
                          ? dict.copiedChallengeBtn
                          : dict.copyChallengeBtn}
                      </BitButton>

                      <BitButton
                        size="xs"
                        variant="warning"
                        onClick={() =>
                          void handleCopyBlink(currentCase.reveal.poolAddress)
                        }
                      >
                        {copiedBlink ? dict.copiedBlinkBtn : dict.copyBlinkBtn}
                      </BitButton>
                    </div>
                  </div>

                  {mode === 'daily' ? (
                    <BitButton
                      variant="primary"
                      size="md"
                      className="w-full"
                      onClick={handleNextCase}
                    >
                      {dailyData && currentIndex < dailyData.cases.length - 1
                        ? `${dict.nextCaseBtn} ▸`
                        : `${dict.viewReportBtn} ▸`}
                    </BitButton>
                  ) : (
                    <BitButton
                      variant="primary"
                      size="md"
                      className="w-full"
                      onClick={handleReturnToDaily}
                    >
                      {dict.backToDailyBtn} ▸
                    </BitButton>
                  )}
                </div>
              )}

              <p className="mt-4 border-t border-line-dim/40 pt-3 text-[11px] leading-relaxed text-muted">
                {dict.verdictDisclaimer}
              </p>
            </BitCard>
          </div>
        </div>
      )}

      {/* Custom Pool Input Bar */}
      <BitCard title={dict.customSectionTitle} className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-xs text-muted">{dict.customSectionSubtitle}</p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void investigateCustomPool(customInput);
            }}
            className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:max-w-2xl"
          >
            <BitInput
              id="custom-pool-input"
              name="poolAddress"
              aria-label={dict.customSectionTitle}
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder={dict.customInputPlaceholder}
              wrapperClassName="min-w-0 flex-1"
              className="text-xs"
            />
            <BitButton
              size="sm"
              disabled={customLoading}
              onClick={() => {
                setCustomInput(SAMPLE_SOLANA_POOL);
                void investigateCustomPool(SAMPLE_SOLANA_POOL);
              }}
              className="shrink-0"
            >
              {dict.samplePoolBtn}
            </BitButton>
            <BitButton
              type="submit"
              size="sm"
              variant="primary"
              disabled={customLoading || !customInput.trim()}
              className="shrink-0"
            >
              {dict.customSubmitBtn}
            </BitButton>
          </form>
        </div>
        {customError && (
          <p className="mt-2 text-xs text-danger">
            {formatFriendlyApiError(customError, locale)}
          </p>
        )}
      </BitCard>
    </div>
  );
}
