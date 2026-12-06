'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { BattlePayload, CameraMode, BattleSpeed } from './types';
import { ArenaScene3D } from './ArenaScene3D';
import { ArenaHud } from './ArenaHud';
import { BattleResultPanel } from './BattleResultPanel';
import { createSoundEngine, type SoundEngine } from './soundEngine';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { getMarketConditionCopy } from '@/lib/marketBuff';
import { BitBadge, BitCard } from '@/components/ui/8bit';

interface ArenaBattleClientProps {
  payload: BattlePayload;
}

export function ArenaBattleClient({ payload }: ArenaBattleClientProps) {
  const { locale } = useLanguage();
  const { result } = payload;
  const { p1, p2, events, marketCondition } = result;
  const marketCopy = marketCondition
    ? getMarketConditionCopy(marketCondition, locale)
    : null;

  const [stepIndex, setStepIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<BattleSpeed>(1);
  const [cameraMode, setCameraMode] = useState<CameraMode>('vs');
  const [soundEnabled, setSoundEnabled] = useState(false);

  const soundEngineRef = useRef<SoundEngine | null>(null);
  const hasPlayedVictoryRef = useRef(false);

  // Initialize SoundEngine on mount & cleanup on unmount
  useEffect(() => {
    soundEngineRef.current = createSoundEngine(false);
    return () => {
      soundEngineRef.current?.dispose();
      soundEngineRef.current = null;
    };
  }, []);

  const isFinished = stepIndex >= events.length - 1;

  // Active step event or initial state
  const activeEvent = useMemo(() => {
    if (stepIndex < 0 || stepIndex >= events.length) return null;
    return events[stepIndex];
  }, [events, stepIndex]);

  // Derived current HP & SP
  const currentHpSp = useMemo(() => {
    if (stepIndex < 0) {
      return {
        p1Hp: p1.derived.maxHp,
        p2Hp: p2.derived.maxHp,
        p1Sp: 0,
        p2Sp: 0,
        currentTurn: 1,
      };
    }
    const ev = events[Math.min(stepIndex, events.length - 1)];
    return {
      p1Hp: ev.p1HpAfter,
      p2Hp: ev.p2HpAfter,
      p1Sp: ev.p1SpAfter,
      p2Sp: ev.p2SpAfter,
      currentTurn: ev.turn,
    };
  }, [p1.derived.maxHp, p2.derived.maxHp, events, stepIndex]);

  // Trigger Sound Effects on battle step event changes
  useEffect(() => {
    if (!activeEvent || !soundEngineRef.current || !soundEnabled) return;
    const engine = soundEngineRef.current;

    const { attacker, actionType, isCrit, isEvaded } = activeEvent;
    const attackerFighter = attacker === 'p1' ? p1 : p2;

    // 1. Attack / Skill execution sound (Immediate)
    if (actionType === 'skill') {
      engine.playSkill(attackerFighter.element);
    } else {
      engine.playAttack();
    }

    // 2. Hit / Evade impact sound (Synced with attack hit timing: ~200ms)
    const hitDelay = speed === 1 ? 220 : 120;
    const hitTimer = setTimeout(() => {
      if (!soundEngineRef.current || !soundEnabled) return;
      if (isEvaded) {
        soundEngineRef.current.playEvade();
      } else {
        soundEngineRef.current.playHit(isCrit);
      }
    }, hitDelay);

    return () => clearTimeout(hitTimer);
  }, [activeEvent, soundEnabled, speed, p1, p2]);

  // Play victory fanfare once when battle concludes
  useEffect(() => {
    if (isFinished && soundEnabled && !hasPlayedVictoryRef.current && soundEngineRef.current) {
      hasPlayedVictoryRef.current = true;
      const fanfareDelay = speed === 1 ? 400 : 250;
      const victoryTimer = setTimeout(() => {
        soundEngineRef.current?.playVictory();
      }, fanfareDelay);
      return () => clearTimeout(victoryTimer);
    }
  }, [isFinished, soundEnabled, speed]);

  // Step advancement timer (stops automatically when isFinished, with skill pause)
  useEffect(() => {
    if (!isPlaying || isFinished) return;

    // Special skill steps get extra dramatic pause (1900ms / 950ms)
    const isSpecial = activeEvent?.actionType === 'skill';
    const baseDelay = speed === 1 ? (isSpecial ? 1900 : 1400) : (isSpecial ? 950 : 700);

    const timer = setTimeout(() => {
      setStepIndex((prev) => prev + 1);
    }, baseDelay);

    return () => clearTimeout(timer);
  }, [isPlaying, isFinished, speed, stepIndex, activeEvent]);

  // Actions
  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (soundEngineRef.current) {
        soundEngineRef.current.unlock();
        soundEngineRef.current.setEnabled(next);
        if (next) {
          soundEngineRef.current.playToggleOn();
        }
      }
      return next;
    });
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (isFinished) {
      hasPlayedVictoryRef.current = false;
      setStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((v) => !v);
    }
  }, [isFinished]);

  const handleToggleSpeed = useCallback(() => {
    setSpeed((s) => (s === 1 ? 2 : 1));
  }, []);

  const handleSkip = useCallback(() => {
    setStepIndex(events.length - 1);
    setIsPlaying(false);
  }, [events.length]);

  const handleReplay = useCallback(() => {
    hasPlayedVictoryRef.current = false;
    setStepIndex(-1);
    setIsPlaying(true);
  }, []);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 flex flex-col gap-6">
      {/* 0. Realtime Market Weather Bar (CoinGecko / GeckoTerminal) */}
      {marketCondition && marketCopy && (
        <BitCard
          tone={
            marketCondition.mood === 'sunny'
              ? 'accent'
              : marketCondition.mood === 'stormy'
                ? 'danger'
                : 'default'
          }
          className="px-4 py-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-arcade text-[10px] text-amber">
                {marketCopy.icon} {marketCopy.title}
              </span>
              <span className="text-accent font-bold">{marketCopy.effect}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              {marketCondition.solPriceUsd > 0 && (
                <span className="border border-line-dim bg-bg px-2 py-0.5 text-ink">
                  SOL ${marketCondition.solPriceUsd.toFixed(2)} (
                  {marketCondition.solChange24hPct >= 0 ? '+' : ''}
                  {marketCondition.solChange24hPct.toFixed(1)}%)
                </span>
              )}
              <BitBadge tone="primary">{marketCopy.sourceLabel}</BitBadge>
            </div>
          </div>
          <p className="mt-2 border-t border-line-dim/40 pt-1.5 text-[10px] text-muted">
            Data by{' '}
            <a
              href="https://www.geckoterminal.com/?utm_source=solavatar&utm_medium=referral"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline hover:opacity-80"
            >
              GeckoTerminal
            </a>{' '}
            &amp;{' '}
            <a
              href="https://www.coingecko.com/en/api?utm_source=solavatar&utm_medium=referral"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline hover:opacity-80"
            >
              Powered by CoinGecko API
            </a>
            <span className="ml-2">
              {locale === 'en'
                ? '— Arena buffs are computed by Solavatar (not official CoinGecko fields).'
                : '— ※相場バフは Solavatar 独自のゲーム補正であり、CoinGecko 公式の評価値ではありません。'}
            </span>
          </p>
        </BitCard>
      )}

      {/* 1. HUD & Controls (Top) */}
      <ArenaHud
        p1={p1}
        p2={p2}
        p1Hp={currentHpSp.p1Hp}
        p2Hp={currentHpSp.p2Hp}
        p1Sp={currentHpSp.p1Sp}
        p2Sp={currentHpSp.p2Sp}
        currentTurn={currentHpSp.currentTurn}
        maxTurns={20}
        activeEvent={activeEvent}
        isPlaying={isPlaying && !isFinished}
        speed={speed}
        isFinished={isFinished}
        soundEnabled={soundEnabled}
        onTogglePlay={handleTogglePlay}
        onToggleSpeed={handleToggleSpeed}
        onToggleSound={handleToggleSound}
        onSkip={handleSkip}
        onReplay={handleReplay}
      />

      {/* 2. 3D VS Arena Viewport */}
      <ArenaScene3D
        p1={p1}
        p2={p2}
        activeEvent={activeEvent}
        winner={isFinished ? result.winner : null}
        isFinished={isFinished}
        cameraMode={cameraMode}
        onCameraModeChange={setCameraMode}
      />

      {/* 3. Result Section (Appears when match concludes) */}
      {isFinished && (
        <BattleResultPanel result={result} onReplay={handleReplay} />
      )}
    </div>
  );
}
