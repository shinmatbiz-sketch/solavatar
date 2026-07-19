'use client';

import { useEffect, useRef } from 'react';
import { ANCIENT_STAGE } from '@/lib/skinGenerator';
import { startAvatarAnimation, downloadSkinPng, downloadCanvasPng } from './avatarCanvas';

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
}

export function AvatarDisplay({
  name,
  element,
  colors,
  skinPixels,
  stage,
  rarity,
  primaryStat,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    return startAvatarAnimation(canvasRef.current, { skinPixels, element, colors, stage });
  }, [element, skinPixels, colors, stage]);

  const downloadSkin = () => {
    downloadSkinPng(skinPixels, `${name}_minecraft_skin.png`);
  };

  const downloadAvatar = () => {
    if (!canvasRef.current) return;
    downloadCanvasPng(canvasRef.current, `${name}_avatar.png`);
  };

  const speed = stage >= ANCIENT_STAGE ? 'fast' : stage >= 5 ? 'medium' : 'slow';
  const glowClasses = stage >= 3
    ? `glow-active glow-rarity-${rarity} glow-speed-${speed} glow-style-${primaryStat}`
    : '';

  return (
    <div className="w-full flex flex-col items-center justify-center bg-surface-2 p-5 pixel-frame relative">
      <div className="absolute top-3 left-3 flex gap-2">
        <span className="text-[10px] bg-bg px-2 py-0.5 border border-line text-muted">
          64x64 MC SKIN BASE
        </span>
        <span className="text-[10px] bg-accent-dim/40 px-2 py-0.5 border border-accent text-accent">
          128x128 RENDER
        </span>
      </div>

      {/* Render Canvas */}
      <div className={`w-56 h-56 sm:w-64 sm:h-64 border-4 border-line relative mt-4 overflow-hidden pet-screen shadow-2xl flex items-center justify-center ${glowClasses}`}>
        <canvas
          ref={canvasRef}
          width={128}
          height={128}
          style={{
            width: '100%',
            height: '100%',
            imageRendering: 'pixelated',
          }}
        />
      </div>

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
        ※ Skin is fully compatible with Minecraft. Import it to play!
      </p>
    </div>
  );
}
