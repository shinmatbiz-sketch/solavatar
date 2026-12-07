'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ANCIENT_STAGE, colorToStyle, computeFrontView } from '@/lib/skinGenerator';
import type { SkinRecipe } from '@/lib/skin/catalog/types';
import {
  startAvatarAnimation,
  downloadSkinPng,
  downloadCanvasPng,
  downloadAvatarPng,
  elementGradient,
} from './avatarCanvas';
import { AvatarViewer3D } from './AvatarViewer3D';
import { useLanguage } from './i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';

interface Props {
  name: string;
  element: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  skinPixels: number[];
  stage: number;
  rarity: string;
  primaryStat: string;
  skinRecipe?: SkinRecipe;
}

export function AvatarDisplay({
  name,
  element,
  colors,
  skinPixels,
  stage,
  rarity,
  primaryStat,
  skinRecipe,
}: Props) {
  const { locale } = useLanguage();
  const t = getMessages(locale).avatarDisplay;
  const [mode, setMode] = useState<'3D' | '2D'>('3D');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const fallbackView = useMemo(
    () => computeFrontView(skinPixels, stage),
    [skinPixels, stage],
  );
  const bgGradient = useMemo(() => elementGradient(element), [element]);

  useEffect(() => {
    if (mode !== '2D' || !canvasRef.current) return;
    return startAvatarAnimation(canvasRef.current, { skinPixels, element, colors, stage });
  }, [mode, element, skinPixels, colors, stage]);

  const downloadSkin = () => {
    downloadSkinPng(skinPixels, `${name}_minecraft_skin.png`);
  };

  const downloadAvatar = () => {
    if (mode === '2D' && canvasRef.current) {
      downloadCanvasPng(canvasRef.current, `${name}_avatar.png`);
    } else {
      downloadAvatarPng({ skinPixels, element, colors, stage }, `${name}_avatar.png`);
    }
  };

  const speed = stage >= ANCIENT_STAGE ? 'fast' : stage >= 5 ? 'medium' : 'slow';
  const glowClasses = stage >= 3
    ? `glow-active glow-rarity-${rarity} glow-speed-${speed} glow-style-${primaryStat}`
    : '';

  return (
    <div className="w-full flex flex-col items-center justify-center p-5 pixel-glass-card relative">
      {/* Header bar: Badges & 2D/3D Toggle */}
      <div className="w-full flex items-center justify-between mb-2 font-arcade">
        <div className="flex gap-2">
          <span className="text-[8px] bg-bg px-2 py-1 border border-line text-muted">
            {locale === 'en' ? 'MINECRAFT SKIN' : 'マイクラスキン'}
          </span>
          <span className="text-[8px] bg-accent-dim/40 px-2 py-1 border border-accent text-accent">
            {mode === '2D' ? '2D 128x128' : '3D VOXEL'}
          </span>
        </div>

        {/* 3D / 2D Toggle */}
        <div
          role="group"
          aria-label={locale === 'en' ? 'Switch display mode' : '表示モード切替'}
          className="flex items-center border border-line bg-bg p-0.5"
        >
          <button
            type="button"
            onClick={() => setMode('3D')}
            aria-pressed={mode === '3D'}
            className={`px-2.5 py-0.5 text-[9px] font-pixel transition-colors ${
              mode === '3D'
                ? 'bg-accent text-bg font-bold shadow-sm'
                : 'text-muted hover:text-ink'
            }`}
          >
            3D
          </button>
          <button
            type="button"
            onClick={() => setMode('2D')}
            aria-pressed={mode === '2D'}
            className={`px-2.5 py-0.5 text-[9px] font-pixel transition-colors ${
              mode === '2D'
                ? 'bg-accent text-bg font-bold shadow-sm'
                : 'text-muted hover:text-ink'
            }`}
          >
            2D
          </button>
        </div>
      </div>

      {/* Render Canvas or 3D Viewer */}
      <div
        className={`w-56 h-56 sm:w-64 sm:h-64 border-4 border-line relative overflow-hidden pet-screen shadow-2xl flex items-center justify-center ${glowClasses}`}
      >
        {mode === '2D' ? (
          <>
            {/* SSR & zero-flicker SVG fallback layer behind live 2D canvas */}
            <svg
              viewBox="0 0 16 32"
              width={128}
              height={128}
              aria-hidden="true"
              shapeRendering="crispEdges"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                background: `linear-gradient(135deg, ${bgGradient[0]}, ${bgGradient[1]})`,
              }}
            >
              {fallbackView.map((row, y) =>
                row.map((c, x) =>
                  c ? (
                    <rect
                      key={`${x}-${y}`}
                      x={x}
                      y={y}
                      width={1}
                      height={1}
                      fill={colorToStyle(c)}
                    />
                  ) : null,
                ),
              )}
            </svg>
            <canvas
              ref={canvasRef}
              width={128}
              height={128}
              aria-label={`${name} avatar`}
              style={{
                position: 'relative',
                zIndex: 1,
                width: '100%',
                height: '100%',
                imageRendering: 'pixelated',
              }}
            />
          </>
        ) : (
          <AvatarViewer3D
            name={name}
            element={element}
            colors={colors}
            skinPixels={skinPixels}
            stage={stage}
            rarity={rarity}
            onWebGLUnavailable={() => setMode('2D')}
          />
        )}
      </div>

      {mode === '3D' && (
        <span className="text-[9px] text-muted font-pixel mt-1.5 flex items-center gap-1">
          <span>🔄</span> {t.dragHint}
        </span>
      )}

      {skinRecipe && (
        <div className="w-full mt-3 p-2 bg-bg/80 border border-line text-center font-arcade">
          <div className="text-[8px] text-muted tracking-wider flex items-center justify-center gap-1.5 flex-wrap">
            <span className="text-accent font-bold">
              {locale === 'en' ? 'AVATAR PARTS' : 'アバターパーツ'}
            </span>
            <span className="text-line">|</span>
            <span className="text-ink">{skinRecipe.head.label}</span>
            <span className="text-muted">×</span>
            <span className="text-ink">{skinRecipe.body.label}</span>
            <span className="text-muted">×</span>
            <span className="text-ink">{skinRecipe.legs.label}</span>
          </div>
        </div>
      )}

      <div className="w-full flex gap-3 mt-6">
        <button
          onClick={downloadAvatar}
          className="pixel-btn flex-1 py-3 text-xs tracking-wider"
        >
          💾 Avatar (128x128)
        </button>
        <button
          onClick={downloadSkin}
          className="pixel-btn pixel-btn--ghost flex-1 py-3 text-xs tracking-wider"
        >
          🧥 Skin (64x64)
        </button>
      </div>
      <p className="text-[9px] text-muted mt-3 text-center">
        {t.mcNote}
      </p>
    </div>
  );
}

