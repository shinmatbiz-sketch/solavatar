'use client';

import { useMemo, useEffect, useState } from 'react';
import type { FighterSnapshot, BattleTurnEvent, FighterSide } from './types';
import { computeFrontView, ANCIENT_STAGE } from '@/lib/skinGenerator';
import { getLocalizedSkill } from '@/lib/skin/data';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';

interface ArenaFallback2DProps {
  p1: FighterSnapshot;
  p2: FighterSnapshot;
  activeEvent: BattleTurnEvent | null;
  winner: FighterSide | null;
  isFinished: boolean;
}

export function ArenaFallback2D({
  p1,
  p2,
  activeEvent,
  winner,
  isFinished,
}: ArenaFallback2DProps) {
  const { locale } = useLanguage();
  const t = getMessages(locale).arena;
  const [p1Hit, setP1Hit] = useState(false);
  const [p2Hit, setP2Hit] = useState(false);
  const [p1Attack, setP1Attack] = useState(false);
  const [p2Attack, setP2Attack] = useState(false);
  const [floatingDmg, setFloatingDmg] = useState<{
    text: string;
    side: FighterSide;
    isCrit: boolean;
    isSkill: boolean;
    isEvaded: boolean;
  } | null>(null);

  // Trigger animations on new activeEvent
  useEffect(() => {
    if (!activeEvent) return;

    const { attacker, defender } = activeEvent;
    const startTimer = setTimeout(() => {
      if (attacker === 'p1') {
        setP1Attack(true);
      } else {
        setP2Attack(true);
      }
    }, 10);

    const hitTimer = setTimeout(() => {
      setP1Attack(false);
      setP2Attack(false);
      if (defender === 'p2') {
        setP2Hit(true);
        setTimeout(() => setP2Hit(false), 260);
      } else if (defender === 'p1') {
        setP1Hit(true);
        setTimeout(() => setP1Hit(false), 260);
      }
    }, 200);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(hitTimer);
    };
  }, [activeEvent]);

  // Floating damage banner
  useEffect(() => {
    if (!activeEvent) return;
    const { attacker, defender, damage, isCrit, actionType, isEvaded, skillName } = activeEvent;
    const atkFighter = attacker === 'p1' ? p1 : p2;
    const locSkill =
      actionType === 'skill'
        ? getLocalizedSkill(
            atkFighter.className,
            atkFighter.element,
            atkFighter.stats.stage,
            locale,
            skillName ?? atkFighter.skill,
          )
        : null;
    const text = isEvaded
      ? 'MISS / EVADED!'
      : actionType === 'skill'
      ? `💥 ${locSkill ?? 'SKILL'} -${damage}`
      : isCrit
      ? `⚡ CRITICAL! -${damage}`
      : `-${damage}`;

    const showTimer = setTimeout(() => {
      setFloatingDmg({
        text,
        side: defender,
        isCrit,
        isSkill: actionType === 'skill',
        isEvaded,
      });
    }, 10);

    const hideTimer = setTimeout(() => setFloatingDmg(null), 900);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [activeEvent, locale, p1, p2]);

  // Render 16x32 front views
  const p1View = useMemo(() => {
    return computeFrontView(p1.skinPixels, p1.stats.stage);
  }, [p1.skinPixels, p1.stats.stage]);

  const p2View = useMemo(() => {
    return computeFrontView(p2.skinPixels, p2.stats.stage);
  }, [p2.skinPixels, p2.stats.stage]);

  const renderPixelAvatar = (view: ReturnType<typeof computeFrontView>, isShadow = false) => {
    const rects: React.ReactNode[] = [];
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 16; x++) {
        const c = view[y]?.[x];
        if (c && c.a > 0) {
          const fill = isShadow
            ? `rgba(${Math.floor(c.r * 0.7)},${Math.floor(c.g * 0.6)},${Math.floor(c.b * 0.9)},${c.a / 255})`
            : `rgba(${c.r},${c.g},${c.b},${c.a / 255})`;
          rects.push(
            <rect key={`${x}-${y}`} x={x + 8} y={y} width={1} height={1} fill={fill} />,
          );
        }
      }
    }
    return (
      <svg
        viewBox="0 0 32 32"
        className="w-32 h-32 sm:w-44 sm:h-44"
        style={{ imageRendering: 'pixelated' }}
        shapeRendering="crispEdges"
      >
        {rects}
      </svg>
    );
  };

  return (
    <div className="relative w-full h-[360px] sm:h-[420px] bg-gradient-to-b from-[#181e44] to-[#252f6b] overflow-hidden flex flex-col justify-end items-center select-none border-2 border-line">
      {/* 2D Fallback badge */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-2 py-1 bg-surface/80 border border-line text-[10px] text-muted font-arcade">
        <span className="inline-block w-2 h-2 rounded-full bg-accent" />
        2D RETRO ARENA
      </div>

      {/* Cyberpunk Grid Background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage: `
            linear-gradient(to right, #3d4985 1px, transparent 1px),
            linear-gradient(to bottom, #3d4985 1px, transparent 1px)
          `,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Neon Stage Glow Horizon */}
      <div className="absolute bottom-12 inset-x-0 h-28 bg-gradient-to-t from-accent/20 via-transparent to-transparent pointer-events-none" />

      {/* Central Arena Ring Decal */}
      <div className="absolute bottom-6 w-72 sm:w-96 h-12 rounded-[50%] border-2 border-accent/60 shadow-[0_0_24px_rgba(98,230,168,0.35)] bg-[#1e264f]/70 pointer-events-none flex items-center justify-center">
        <span className="text-[10px] tracking-[0.4em] text-accent/80 font-arcade">
          NEO-CRT ARENA
        </span>
      </div>

      {/* Special Skill Cut-in Banner */}
      {activeEvent?.actionType === 'skill' && (() => {
        const atk = activeEvent.attacker === 'p1' ? p1 : p2;
        const locSkill = getLocalizedSkill(
          atk.className,
          atk.element,
          atk.stats.stage,
          locale,
          activeEvent.skillName ?? t.specialSkillFallback,
        );
        return (
          <div className="absolute top-12 inset-x-0 z-30 flex justify-center pointer-events-none animate-bounce">
            <div
              className="px-4 py-1.5 bg-[#0b0e1d]/90 border-2 font-arcade text-xs sm:text-sm tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(255,196,107,0.6)]"
              style={{
                borderColor: activeEvent.attacker === 'p1' ? p1.colors.accent : p2.colors.accent,
                color: activeEvent.attacker === 'p1' ? p1.colors.accent : p2.colors.accent,
              }}
            >
              <span className="text-amber">{t.specialSkillBanner}</span>
              <span className="text-line">|</span>
              <span className="text-ink font-bold">{locSkill}</span>
            </div>
          </div>
        );
      })()}

      {/* Fighters Container */}
      <div className="relative z-10 w-full max-w-2xl px-6 sm:px-16 flex justify-between items-end pb-8">
        {/* P1 Fighter */}
        <div
          className={`flex flex-col items-center transition-transform duration-200 ${
            p1Attack ? 'translate-x-12 scale-105' : ''
          } ${p1Hit ? '-translate-x-6 rotate-[-8deg] filter brightness-200' : ''} ${
            isFinished && winner === 'p1' ? 'animate-bounce' : ''
          } ${isFinished && winner === 'p2' ? 'rotate-90 translate-y-8 opacity-70' : ''}`}
        >
          {/* Ancient Stage 6 Wings/Halo indicator */}
          {p1.stats.stage >= ANCIENT_STAGE && (
            <div className="text-amber text-xs font-arcade animate-pulse mb-1">
              ✨ GOLDEN HALO
            </div>
          )}

          {/* Floating damage notification */}
          {floatingDmg && floatingDmg.side === 'p1' && (
            <div
              className={`absolute -top-10 font-arcade text-xs sm:text-sm tracking-wider px-2 py-1 border whitespace-nowrap animate-bounce ${
                floatingDmg.isEvaded
                  ? 'border-accent text-accent bg-bg/90'
                  : floatingDmg.isSkill
                  ? 'border-amber text-amber bg-bg/90 shadow-[0_0_12px_rgba(255,196,107,0.5)]'
                  : 'border-danger text-danger bg-bg/90'
              }`}
            >
              {floatingDmg.text}
            </div>
          )}

          {renderPixelAvatar(p1View, p1.isShadow)}

          {/* Foot Aura */}
          <div
            className={`w-24 h-4 rounded-[50%] border opacity-70 -mt-2 ${
              p1.isShadow ? 'border-purple-500 bg-purple-900/30' : 'border-accent bg-accent/20'
            }`}
          />
        </div>

        {/* Center VS Indicator */}
        <div className="flex flex-col items-center pb-8 opacity-60">
          <span className="font-arcade text-base sm:text-xl text-amber">VS</span>
        </div>

        {/* P2 Fighter (Mirrored horizontally) */}
        <div
          className={`flex flex-col items-center transition-transform duration-200 ${
            p2Attack ? '-translate-x-12 scale-105' : ''
          } ${p2Hit ? 'translate-x-6 rotate-[8deg] filter brightness-200' : ''} ${
            isFinished && winner === 'p2' ? 'animate-bounce' : ''
          } ${isFinished && winner === 'p1' ? 'rotate-[-90deg] translate-y-8 opacity-70' : ''}`}
        >
          {/* Ancient Stage 6 Wings/Halo indicator */}
          {p2.stats.stage >= ANCIENT_STAGE && (
            <div className="text-amber text-xs font-arcade animate-pulse mb-1">
              ✨ GOLDEN HALO
            </div>
          )}

          {/* Floating damage notification */}
          {floatingDmg && floatingDmg.side === 'p2' && (
            <div
              className={`absolute -top-10 font-arcade text-xs sm:text-sm tracking-wider px-2 py-1 border whitespace-nowrap animate-bounce ${
                floatingDmg.isEvaded
                  ? 'border-accent text-accent bg-bg/90'
                  : floatingDmg.isSkill
                  ? 'border-amber text-amber bg-bg/90 shadow-[0_0_12px_rgba(255,196,107,0.5)]'
                  : 'border-danger text-danger bg-bg/90'
              }`}
            >
              {floatingDmg.text}
            </div>
          )}

          <div style={{ transform: 'scaleX(-1)' }}>
            {renderPixelAvatar(p2View, p2.isShadow)}
          </div>

          {/* Foot Aura */}
          <div
            className={`w-24 h-4 rounded-[50%] border opacity-70 -mt-2 ${
              p2.isShadow ? 'border-purple-500 bg-purple-900/30' : 'border-danger bg-danger/20'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
