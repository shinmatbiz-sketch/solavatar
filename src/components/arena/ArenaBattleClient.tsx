'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import type { BattlePayload, CameraMode, BattleSpeed } from './types';
import { ArenaScene3D } from './ArenaScene3D';
import { ArenaHud } from './ArenaHud';
import { BattleResultPanel } from './BattleResultPanel';

interface ArenaBattleClientProps {
  payload: BattlePayload;
}

export function ArenaBattleClient({ payload }: ArenaBattleClientProps) {
  const { result } = payload;
  const { p1, p2, events } = result;

  const [stepIndex, setStepIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<BattleSpeed>(1);
  const [cameraMode, setCameraMode] = useState<CameraMode>('vs');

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

  // Step advancement timer (stops automatically when isFinished)
  useEffect(() => {
    if (!isPlaying || isFinished) return;

    const delay = speed === 1 ? 1400 : 700;
    const timer = setTimeout(() => {
      setStepIndex((prev) => prev + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [isPlaying, isFinished, speed, stepIndex]);

  // Actions
  const handleTogglePlay = useCallback(() => {
    if (isFinished) {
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
    setStepIndex(-1);
    setIsPlaying(true);
  }, []);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 flex flex-col gap-6">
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
        onTogglePlay={handleTogglePlay}
        onToggleSpeed={handleToggleSpeed}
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
