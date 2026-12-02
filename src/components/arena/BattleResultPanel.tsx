'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { BattleResult } from './types';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';
import { getLocalizedSkill } from '@/lib/skin/data';
import {
  formatBattleNarration,
  getLocalizedMvpStatLabel,
  getLocalizedVictoryTitle,
} from '@/lib/battle';

interface BattleResultPanelProps {
  result: BattleResult;
  onReplay: () => void;
}

export function BattleResultPanel({ result, onReplay }: BattleResultPanelProps) {
  const { locale } = useLanguage();
  const t = getMessages(locale).arena;
  const [copied, setCopied] = useState(false);
  const [showAllLogs, setShowAllLogs] = useState(false);

  const { p1, p2, winner, loser, finishReason, victoryTitle, totalTurns, finalHp, finalHpPct, highlights, events } = result;
  const locVictoryTitle = getLocalizedVictoryTitle(victoryTitle, locale);
  const locMvpStat = getLocalizedMvpStatLabel(
    highlights.mvpStat,
    locale,
    highlights.mvpStatLabel,
  );

  const winnerFighter = winner === 'p1' ? p1 : p2;
  const loserFighter = loser === 'p1' ? p1 : p2;

  // Copy current URL to clipboard
  const copyUrl = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Fallback for permissions
    }
  };

  // Share on X intent
  const shareOnX = () => {
    if (typeof window === 'undefined') return;
    const url = new URL('https://x.com/intent/post');
    const text = t.tweetResult(
      winnerFighter.displayName,
      loserFighter.displayName,
      totalTurns,
      locVictoryTitle,
    );
    url.searchParams.set('text', text);
    url.searchParams.set('url', window.location.href);
    window.open(url.toString(), '_blank', 'noopener,noreferrer');
  };

  // Comparison stat keys
  const statKeys = ['vitality', 'strength', 'wisdom', 'curiosity', 'charm'] as const;

  return (
    <div className="w-full flex flex-col gap-6 fade-in">
      {/* 1. Victory & Banner Hero */}
      <div className="pixel-frame p-6 sm:p-8 bg-surface text-center flex flex-col items-center gap-3 relative overflow-hidden">
        {/* Glow backdrop */}
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 50% 30%, ${winnerFighter.colors.accent}, transparent 70%)`,
          }}
        />

        <div className="flex items-center gap-2">
          <span className="rarity-badge rarity-badge--legend text-xs sm:text-sm font-arcade">
            {finishReason === 'KO' ? t.koFinish : t.judgeDecision}
          </span>
          <span className="text-amber font-arcade text-xs sm:text-sm tracking-widest border border-amber px-2 py-0.5">
            {locVictoryTitle}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-arcade tracking-wider text-ink mt-2">
          {t.winnerPrefix}{' '}
          <span style={{ color: winnerFighter.colors.accent }}>
            {winnerFighter.displayName}
          </span>
        </h1>

        <p className="text-sm text-muted font-pixel">
          {t.decidingTurnLabel}{' '}
          <span className="text-amber font-bold">
            {totalTurns}{locale === 'en' ? ` ${t.turnUnit}` : t.turnUnit}
          </span>{' '}
          | {t.remainingHpLabel}{' '}
          <span className="text-accent font-bold">
            {finalHp[winner]} ({finalHpPct[winner]}%)
          </span>
        </p>

        {/* Share & Match Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-4 z-10">
          <button
            type="button"
            onClick={shareOnX}
            className="pixel-btn px-5 py-2.5 text-xs font-arcade flex items-center gap-2 bg-[#1d9bf0] text-white border-[#0c7abf]"
          >
            <span>𝕏</span> {t.shareXBtn}
          </button>

          <button
            type="button"
            onClick={copyUrl}
            className="pixel-btn pixel-btn--ghost px-4 py-2.5 text-xs font-pixel"
          >
            {copied ? t.copiedBattleUrl : t.copyBattleUrl}
          </button>

          <button
            type="button"
            onClick={onReplay}
            className="pixel-btn pixel-btn--ghost px-4 py-2.5 text-xs font-pixel"
          >
            {t.rewatchBtn}
          </button>

          <Link
            href={`/playground?p1=${encodeURIComponent(winnerFighter.address)}`}
            className="pixel-btn px-4 py-2.5 text-xs font-pixel"
          >
            {t.nextOpponentBtn}
          </Link>
        </div>
      </div>

      {/* 2. 5 Stats Direct Comparison (VS Axis) */}
      <div className="pixel-glass-card p-6">
        <div className="flex items-center justify-between border-b border-line pb-3 mb-5">
          <h2 className="text-sm font-arcade text-ink tracking-wider flex items-center gap-2">
            <span className="text-accent">▣</span> {t.statsCompareTitle}
          </h2>
          <div className="text-[10px] text-muted font-pixel">
            {t.limitBreakHint}
          </div>
        </div>

        {/* Attribute Advantage Banner */}
        <div className="grid grid-cols-2 gap-3 mb-5 p-2.5 bg-bg/60 border border-line text-xs font-pixel">
          <div className="flex items-center justify-between">
            <span className="text-muted">{t.p1Compat}</span>
            <span
              className={`font-arcade text-[10px] ${
                p1.elementMultiplier > 1.0
                  ? 'text-accent'
                  : p1.elementMultiplier < 1.0
                  ? 'text-danger'
                  : 'text-ink'
              }`}
            >
              {p1.elementMultiplier > 1.0
                ? t.compatAdvantage(p1.elementMultiplier.toFixed(2))
                : p1.elementMultiplier < 1.0
                ? t.compatDisadvantage(p1.elementMultiplier.toFixed(2))
                : t.compatNeutral}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-muted">{t.p2Compat}</span>
            <span
              className={`font-arcade text-[10px] ${
                p2.elementMultiplier > 1.0
                  ? 'text-accent'
                  : p2.elementMultiplier < 1.0
                  ? 'text-danger'
                  : 'text-ink'
              }`}
            >
              {p2.elementMultiplier > 1.0
                ? t.compatAdvantage(p2.elementMultiplier.toFixed(2))
                : p2.elementMultiplier < 1.0
                ? t.compatDisadvantage(p2.elementMultiplier.toFixed(2))
                : t.compatNeutral}
            </span>
          </div>
        </div>

        {/* 5 Stats Bars Comparison */}
        <div className="flex flex-col gap-4">
          {statKeys.map((key) => {
            const v1 = p1.stats[key] ?? 0;
            const v2 = p2.stats[key] ?? 0;
            const stars1 = Math.floor(v1 / 100);
            const stars2 = Math.floor(v2 / 100);

            const maxVal = Math.max(v1, v2, 100);
            const pct1 = Math.min(100, Math.round((v1 / maxVal) * 100));
            const pct2 = Math.min(100, Math.round((v2 / maxVal) * 100));

            const isP1Adv = v1 > v2;
            const isP2Adv = v2 > v1;

            return (
              <div key={key} className="flex flex-col gap-1">
                {/* Stat Center Label */}
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5 font-mono">
                    <span className={isP1Adv ? 'text-accent font-bold' : 'text-ink'}>
                      {v1}
                    </span>
                    {stars1 > 0 && <span className="text-amber text-[10px]">{'★'.repeat(stars1)}</span>}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-arcade text-[10px] text-ink">
                      {t.statAxisShort[key]?.code}
                    </span>
                    <span className="text-[10px] text-muted hidden sm:inline">
                      ({t.statAxisShort[key]?.name})
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 font-mono">
                    {stars2 > 0 && <span className="text-amber text-[10px]">{'★'.repeat(stars2)}</span>}
                    <span className={isP2Adv ? 'text-accent font-bold' : 'text-ink'}>
                      {v2}
                    </span>
                  </div>
                </div>

                {/* Mirrored Progress Bars */}
                <div className="grid grid-cols-2 gap-2 h-3.5 bg-bg/80 border border-line p-0.5">
                  {/* P1 bar (fills right-to-left) */}
                  <div className="w-full h-full flex justify-end overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isP1Adv ? 'bg-accent' : 'bg-line'
                      }`}
                      style={{ width: `${pct1}%` }}
                    />
                  </div>

                  {/* P2 bar (fills left-to-right) */}
                  <div className="w-full h-full flex justify-start overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isP2Adv ? 'bg-accent' : 'bg-line'
                      }`}
                      style={{ width: `${pct2}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Match Highlights & MVP */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Max Damage */}
        <div className="pixel-glass-card p-4 flex flex-col justify-between">
          <span className="text-[10px] text-muted font-arcade uppercase">
            {t.maxDamageTitle}
          </span>
          <div className="my-2">
            <span className="text-2xl font-arcade text-danger">
              {highlights.maxDamage}
            </span>
            <span className="text-xs text-muted ml-2">DMG</span>
          </div>
          <span className="text-xs text-muted font-pixel">
            {highlights.maxDamageBy === 'p1' ? p1.displayName : p2.displayName} (Turn {highlights.maxDamageTurn})
          </span>
        </div>

        {/* Skill & Crit Stats */}
        <div className="pixel-glass-card p-4 flex flex-col justify-between">
          <span className="text-[10px] text-muted font-arcade uppercase">
            {t.skillCritTitle}
          </span>
          <div className="grid grid-cols-2 gap-2 my-2 text-xs font-mono">
            <div>
              <p className="text-muted text-[10px]">{t.skillFiredLabel}</p>
              <p className="text-amber font-bold">
                {t.timesLabel(highlights.p1SkillCount, highlights.p2SkillCount)}
              </p>
            </div>
            <div>
              <p className="text-muted text-[10px]">{t.critLabel}</p>
              <p className="text-danger font-bold">
                {t.timesLabel(highlights.p1CritCount, highlights.p2CritCount)}
              </p>
            </div>
          </div>
          <span className="text-xs text-muted font-pixel">
            {t.evadeSummary(highlights.p1EvadeCount, highlights.p2EvadeCount)}
          </span>
        </div>

        {/* MVP Stat */}
        <div className="pixel-glass-card p-4 flex flex-col justify-between">
          <span className="text-[10px] text-muted font-arcade uppercase">
            {t.mvpStatTitle}
          </span>
          <div className="my-2">
            <span className="text-lg font-arcade text-accent">
              {locMvpStat}
            </span>
          </div>
          <span className="text-xs text-muted font-pixel">
            {t.mvpStatDesc}
          </span>
        </div>
      </div>

      {/* 4. Complete Turn Log (Accordion) */}
      <div className="pixel-glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-arcade text-ink tracking-wider flex items-center gap-2">
            <span>📜</span> {t.turnLogTitle(events.length)}
          </h2>
          <button
            type="button"
            onClick={() => setShowAllLogs((v) => !v)}
            className="pixel-btn pixel-btn--ghost px-3 py-1 text-xs"
          >
            {showAllLogs ? t.collapseBtn : t.expandAllBtn}
          </button>
        </div>

        <div className="flex flex-col gap-2 max-h-[480px] overflow-y-auto pr-1">
          {(showAllLogs ? events : events.slice(0, 4)).map((ev) => {
            const attacker = ev.attacker === 'p1' ? p1 : p2;
            const defender = ev.defender === 'p1' ? p1 : p2;
            const locSkill =
              ev.actionType === 'skill'
                ? getLocalizedSkill(
                    attacker.className,
                    attacker.element,
                    attacker.stats.stage,
                    locale,
                    ev.skillName ?? attacker.skill,
                  )
                : null;
            const narration = formatBattleNarration(
              ev,
              attacker.displayName,
              defender.displayName,
              locSkill,
              locale,
            );
            return (
              <div
                key={ev.step}
                className="p-3 bg-bg/70 border border-line text-xs font-pixel flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 bg-surface border border-line text-[9px] font-arcade text-amber">
                    T{ev.turn} #{ev.step}
                  </span>
                  <span className="font-arcade text-[10px] text-muted">
                    [{ev.attacker.toUpperCase()}]
                  </span>
                  <span className="text-ink">{narration}</span>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto text-[10px] font-mono text-muted">
                  {ev.actionType === 'skill' && (
                    <span className="px-1.5 py-0.5 bg-amber/20 text-amber border border-amber font-arcade text-[8px]">
                      SKILL
                    </span>
                  )}
                  {ev.isCrit && (
                    <span className="px-1.5 py-0.5 bg-danger/20 text-danger border border-danger font-arcade text-[8px]">
                      CRIT
                    </span>
                  )}
                  {ev.isEvaded && (
                    <span className="px-1.5 py-0.5 bg-accent/20 text-accent border border-accent font-arcade text-[8px]">
                      EVADED
                    </span>
                  )}
                  <span>
                    P1: {ev.p1HpAfter} HP | P2: {ev.p2HpAfter} HP
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Avatar Profiles Footers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href={`/w/${encodeURIComponent(p1.address)}`}
          className="pixel-glass-card pixel-glass-card--link p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">👤</span>
            <div>
              <p className="text-xs font-arcade text-ink">{p1.displayName}</p>
              <p className="text-[10px] text-muted">{t.viewStatusSheet}</p>
            </div>
          </div>
          <span className="text-muted text-xs">▸</span>
        </Link>

        <Link
          href={`/w/${encodeURIComponent(p2.address)}`}
          className="pixel-glass-card pixel-glass-card--link p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">👤</span>
            <div>
              <p className="text-xs font-arcade text-ink">{p2.displayName}</p>
              <p className="text-[10px] text-muted">{t.viewStatusSheet}</p>
            </div>
          </div>
          <span className="text-muted text-xs">▸</span>
        </Link>
      </div>
    </div>
  );
}
