'use client';

import type { FighterSnapshot, BattleTurnEvent, BattleSpeed } from './types';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';
import { getRarityLabel } from '@/lib/labels';
import { getLocalizedElement, getLocalizedSkill } from '@/lib/skin/data';
import { formatBattleNarration } from '@/lib/battle';

interface ArenaHudProps {
  p1: FighterSnapshot;
  p2: FighterSnapshot;
  p1Hp: number;
  p2Hp: number;
  p1Sp: number;
  p2Sp: number;
  currentTurn: number;
  maxTurns: number;
  activeEvent: BattleTurnEvent | null;
  isPlaying: boolean;
  speed: BattleSpeed;
  isFinished: boolean;
  soundEnabled: boolean;
  onTogglePlay: () => void;
  onToggleSpeed: () => void;
  onToggleSound: () => void;
  onSkip: () => void;
  onReplay: () => void;
}

export function ArenaHud({
  p1,
  p2,
  p1Hp,
  p2Hp,
  p1Sp,
  p2Sp,
  currentTurn,
  maxTurns,
  activeEvent,
  isPlaying,
  speed,
  isFinished,
  soundEnabled,
  onTogglePlay,
  onToggleSpeed,
  onToggleSound,
  onSkip,
  onReplay,
}: ArenaHudProps) {
  const { locale } = useLanguage();
  const t = getMessages(locale).arena;

  const p1HpPct = Math.max(0, Math.min(100, (p1Hp / p1.derived.maxHp) * 100));
  const p2HpPct = Math.max(0, Math.min(100, (p2Hp / p2.derived.maxHp) * 100));

  const p1SpPct = Math.max(0, Math.min(100, p1Sp));
  const p2SpPct = Math.max(0, Math.min(100, p2Sp));

  const tickerText = (() => {
    if (!activeEvent) return t.roundStart;
    const attacker = activeEvent.attacker === 'p1' ? p1 : p2;
    const defender = activeEvent.defender === 'p1' ? p1 : p2;
    const locSkill =
      activeEvent.actionType === 'skill'
        ? getLocalizedSkill(
            attacker.className,
            attacker.element,
            attacker.stats.stage,
            locale,
            activeEvent.skillName ?? attacker.skill,
          )
        : null;
    return formatBattleNarration(
      activeEvent,
      attacker.displayName,
      defender.displayName,
      locSkill,
      locale,
    );
  })();

  return (
    <div className="w-full flex flex-col gap-2 select-none">
      {/* Top Arcade HUD: Fighter Bars + Turn Clock */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_120px_1fr] gap-3 items-center bg-surface/90 backdrop-blur border-2 border-line p-3 pixel-frame">
        {/* P1 Bar (Left) */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 truncate">
              <span className={`rarity-badge rarity-badge--${p1.stats.rarity} text-[8px]`}>
                {getRarityLabel(p1.stats.rarityLabel, locale)}
              </span>
              <span className="font-arcade text-ink truncate text-[11px]">
                {p1.displayName}
              </span>
              <span className="text-[10px] text-muted">Lv.{p1.stats.level}</span>
            </div>
            <span
              className="text-[9px] px-1.5 py-0.5 border font-arcade"
              style={{
                borderColor: p1.colors.accent,
                color: p1.colors.accent,
                backgroundColor: `${p1.colors.accent}15`,
              }}
            >
              {getLocalizedElement(p1.element, locale)}
            </span>
          </div>

          {/* HP Bar */}
          <div>
            <div className="flex justify-between text-[10px] font-mono text-muted mb-0.5">
              <span className="font-arcade text-[9px] text-accent">HP</span>
              <span>
                {Math.max(0, p1Hp)} / {p1.derived.maxHp}
              </span>
            </div>
            <div className="relative w-full h-3.5 bg-bg border border-line overflow-hidden">
              {/* Red damage depletion trail */}
              <div
                className="absolute left-0 top-0 bottom-0 bg-danger/60 arena-hp-trail"
                style={{ width: `${p1HpPct}%` }}
              />
              {/* Active HP fill */}
              <div
                className="absolute left-0 top-0 bottom-0 bg-accent arena-hp-bar"
                style={{ width: `${p1HpPct}%` }}
              />
            </div>
          </div>

          {/* SP Gauge */}
          <div>
            <div className="flex justify-between text-[9px] font-mono text-muted mb-0.5">
              <span
                className={`font-arcade text-[8px] ${
                  p1SpPct >= 100 ? 'text-amber animate-pulse' : 'text-muted'
                }`}
              >
                {p1SpPct >= 100 ? t.specialReady : t.spGauge}
              </span>
              <span className={p1SpPct >= 100 ? 'text-amber font-bold' : ''}>
                {Math.round(p1SpPct)}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-bg border border-line overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  p1SpPct >= 100 ? 'bg-amber shadow-[0_0_8px_#ffc46b]' : 'bg-[#3b82f6]'
                }`}
                style={{ width: `${p1SpPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center: Turn Timer Badge */}
        <div className="flex flex-col items-center justify-center py-1">
          <div className="px-3 py-1 bg-bg border-2 border-amber flex flex-col items-center shadow-[0_0_10px_rgba(255,196,107,0.2)]">
            <span className="text-[8px] text-amber tracking-widest font-arcade">TURN</span>
            <span className="text-base sm:text-lg font-arcade text-ink leading-tight">
              {Math.min(maxTurns, Math.max(1, currentTurn))}
              <span className="text-xs text-muted">/{maxTurns}</span>
            </span>
          </div>
        </div>

        {/* P2 Bar (Right) */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span
              className="text-[9px] px-1.5 py-0.5 border font-arcade"
              style={{
                borderColor: p2.colors.accent,
                color: p2.colors.accent,
                backgroundColor: `${p2.colors.accent}15`,
              }}
            >
              {getLocalizedElement(p2.element, locale)}
            </span>
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-[10px] text-muted">Lv.{p2.stats.level}</span>
              <span
                className={`font-arcade truncate text-[11px] ${
                  p2.isShadow ? 'text-purple-400' : 'text-ink'
                }`}
              >
                {p2.displayName}
              </span>
              <span className={`rarity-badge rarity-badge--${p2.stats.rarity} text-[8px]`}>
                {getRarityLabel(p2.stats.rarityLabel, locale)}
              </span>
            </div>
          </div>

          {/* HP Bar */}
          <div>
            <div className="flex justify-between text-[10px] font-mono text-muted mb-0.5">
              <span>
                {Math.max(0, p2Hp)} / {p2.derived.maxHp}
              </span>
              <span className="font-arcade text-[9px] text-danger">HP</span>
            </div>
            <div className="relative w-full h-3.5 bg-bg border border-line overflow-hidden flex justify-end">
              {/* Red damage depletion trail */}
              <div
                className="absolute right-0 top-0 bottom-0 bg-danger/60 arena-hp-trail"
                style={{ width: `${p2HpPct}%` }}
              />
              {/* Active HP fill */}
              <div
                className="absolute right-0 top-0 bottom-0 bg-danger arena-hp-bar"
                style={{ width: `${p2HpPct}%` }}
              />
            </div>
          </div>

          {/* SP Gauge */}
          <div>
            <div className="flex justify-between text-[9px] font-mono text-muted mb-0.5">
              <span className={p2SpPct >= 100 ? 'text-amber font-bold' : ''}>
                {Math.round(p2SpPct)}%
              </span>
              <span
                className={`font-arcade text-[8px] ${
                  p2SpPct >= 100 ? 'text-amber animate-pulse' : 'text-muted'
                }`}
              >
                {p2SpPct >= 100 ? t.specialReady : t.spGauge}
              </span>
            </div>
            <div className="w-full h-1.5 bg-bg border border-line overflow-hidden flex justify-end">
              <div
                className={`h-full transition-all duration-200 ${
                  p2SpPct >= 100 ? 'bg-amber shadow-[0_0_8px_#ffc46b]' : 'bg-[#3b82f6]'
                }`}
                style={{ width: `${p2SpPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Commentary Live Ticker */}
      <div className="w-full px-4 py-2 bg-bg/95 border border-line flex items-center gap-3">
        <span className="text-amber font-arcade text-xs animate-pulse">▶</span>
        <p className="text-xs sm:text-sm font-pixel text-ink truncate leading-normal">
          {tickerText}
        </p>
      </div>

      {/* Playback Controls Toolbar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 p-2 bg-surface/80 border border-line">
        <div className="flex items-center gap-2">
          {!isFinished ? (
            <button
              type="button"
              onClick={onTogglePlay}
              className="pixel-btn px-3 py-1.5 text-xs flex items-center gap-1.5"
            >
              {isPlaying ? t.pauseBtn : t.playBtn}
            </button>
          ) : (
            <button
              type="button"
              onClick={onReplay}
              className="pixel-btn px-3 py-1.5 text-xs flex items-center gap-1.5"
            >
              {t.replayBtn}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSpeed}
            className="pixel-btn pixel-btn--ghost px-3 py-1.5 text-xs font-arcade"
            title={t.speedBtnTitle}
          >
            SPEED: {speed}x
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            className={`pixel-btn px-3 py-1.5 text-xs flex items-center gap-1.5 font-arcade transition-colors ${
              soundEnabled
                ? 'bg-accent text-bg border-accent font-bold shadow-[0_0_8px_rgba(98,230,168,0.4)]'
                : 'pixel-btn--ghost text-muted'
            }`}
            title={t.soundBtnTitle}
          >
            {soundEnabled ? '🔊 SE: ON' : '🔇 SE: OFF'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {!isFinished && (
            <button
              type="button"
              onClick={onSkip}
              className="pixel-btn pixel-btn--ghost px-3.5 py-1.5 text-xs text-amber border-amber/50 hover:border-amber"
            >
              {t.skipBtn}
            </button>
          )}

          {isFinished && (
            <button
              type="button"
              onClick={onReplay}
              className="pixel-btn pixel-btn--ghost px-3 py-1.5 text-xs"
            >
              {t.rewatchShortBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
