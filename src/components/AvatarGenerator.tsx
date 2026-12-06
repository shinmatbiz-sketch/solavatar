'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import {
  generateCharacterData,
  computeFrontView,
  colorToStyle,
  ANCIENT_STAGE,
  type CharacterData,
} from '@/lib/skinGenerator';
import {
  startAvatarAnimation,
  downloadSkinPng,
  downloadCanvasPng,
  downloadAvatarPng,
  elementGradient,
} from './avatarCanvas';
import { AvatarViewer3D } from './AvatarViewer3D';
import { StatBar } from './StatBar';

// Helper to generate a random Solana address for demo
function generateRandomAddress(): string {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < 44; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

const DEFAULT_ADDR = 'SolavatarPlayDeterminismAddr1111111111111111';

export function AvatarGenerator() {
  const [address, setAddress] = useState(DEFAULT_ADDR);
  const [charData, setCharData] = useState<CharacterData>(() =>
    generateCharacterData(DEFAULT_ADDR, ANCIENT_STAGE),
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [mode, setMode] = useState<'3D' | '2D'>('3D');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const fallbackView = useMemo(
    () => computeFrontView(charData.skinPixels, ANCIENT_STAGE),
    [charData.skinPixels],
  );
  const bgGradient = useMemo(
    () => elementGradient(charData.element),
    [charData.element],
  );

  const handleGenerate = (targetAddr = address) => {
    if (!targetAddr.trim()) return;
    setIsGenerating(true);
    setTimeout(() => {
      const data = generateCharacterData(targetAddr, ANCIENT_STAGE);
      setCharData(data);
      setIsGenerating(false);
    }, 250);
  };

  // Canvas animation logic — stage 6 for generator preview (fully unlocked + wings)
  useEffect(() => {
    if (mode !== '2D' || !charData || !canvasRef.current) return;
    const { element, skinPixels, colors } = charData;
    return startAvatarAnimation(canvasRef.current, { skinPixels, element, colors, stage: ANCIENT_STAGE });
  }, [mode, charData]);

  // Downloader for 64x64 Minecraft Skin
  const downloadSkin = () => {
    if (!charData) return;
    downloadSkinPng(charData.skinPixels, `${charData.name}_minecraft_skin.png`);
  };

  // Downloader for 128x128 Avatar
  const downloadAvatar = () => {
    if (!charData) return;
    if (mode === '2D' && canvasRef.current) {
      downloadCanvasPng(canvasRef.current, `${charData.name}_avatar.png`);
    } else {
      downloadAvatarPng(
        {
          skinPixels: charData.skinPixels,
          element: charData.element,
          colors: charData.colors,
          stage: ANCIENT_STAGE,
        },
        `${charData.name}_avatar.png`,
      );
    }
  };

  return (
    <div className="w-full max-w-4xl flex flex-col gap-8 fade-in">
      <div className="flex flex-col md:flex-row gap-6 items-center justify-between p-6 pixel-glass-card">
        <div className="flex-1 w-full">
          <label className="text-xs text-muted tracking-widest block mb-2">
            SOLANA ADDRESS FOR GENERATION
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter Solana Address..."
              className="pixel-input flex-1 px-4 py-3 text-sm rounded-none w-full"
            />
            <button
              onClick={() => handleGenerate()}
              disabled={isGenerating || !address}
              className="pixel-btn px-6 py-3 text-sm shrink-0 uppercase tracking-wider"
            >
              {isGenerating ? 'Analyzing...' : 'Generate'}
            </button>
          </div>
          <div className="mt-3 flex gap-4">
            <button
              onClick={() => {
                const randAddr = generateRandomAddress();
                setAddress(randAddr);
                handleGenerate(randAddr);
              }}
              className="text-xs text-accent hover:underline cursor-pointer"
            >
              🎲 Random Address
            </button>
            <button
              onClick={() => {
                const testAddr = 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK';
                setAddress(testAddr);
                handleGenerate(testAddr);
              }}
              className="text-xs text-muted hover:text-accent cursor-pointer"
            >
              📝 Test Address A
            </button>
          </div>
        </div>
      </div>

      {charData && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
          {/* LEFT COLUMN: Avatar View & Actions */}
          <div className="md:col-span-5 flex flex-col gap-6">
            <div className="p-6 flex flex-col items-center justify-center relative pixel-glass-card">
              <div className="w-full flex items-center justify-between gap-2 mb-3">
                <div className="flex gap-2">
                  <span className="text-[10px] bg-bg px-2 py-0.5 border border-line text-muted">
                    64x64 MC SKIN BASE
                  </span>
                  <span className="text-[10px] bg-accent-dim/40 px-2 py-0.5 border border-accent text-accent">
                    {mode === '3D' ? '3D VOXEL' : '2D 128x128'}
                  </span>
                </div>
                <div
                  role="group"
                  aria-label="Switch avatar view mode"
                  className="flex items-center border border-line bg-bg p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setMode('3D')}
                    aria-pressed={mode === '3D'}
                    className={`px-2 py-0.5 text-[10px] font-pixel transition-colors ${
                      mode === '3D'
                        ? 'bg-accent text-bg font-bold'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('2D')}
                    aria-pressed={mode === '2D'}
                    className={`px-2 py-0.5 text-[10px] font-pixel transition-colors ${
                      mode === '2D'
                        ? 'bg-accent text-bg font-bold'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    2D
                  </button>
                </div>
              </div>

              {/* Render 3D Viewer or 2D Canvas */}
              <div className="w-64 h-64 border-4 border-line relative overflow-hidden pet-screen shadow-2xl flex items-center justify-center">
                {mode === '3D' ? (
                  <AvatarViewer3D
                    name={charData.name}
                    element={charData.element}
                    colors={charData.colors}
                    skinPixels={charData.skinPixels}
                    stage={ANCIENT_STAGE}
                    rarity="legend"
                    onWebGLUnavailable={() => setMode('2D')}
                  />
                ) : (
                  <>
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
                      aria-label={`${charData.name} avatar`}
                      style={{
                        position: 'relative',
                        zIndex: 1,
                        width: '100%',
                        height: '100%',
                        imageRendering: 'pixelated',
                      }}
                    />
                  </>
                )}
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
              <p className="text-[10px] text-muted mt-3 text-center">
                ※ Skin is fully compatible with Minecraft. Import it to play!
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: Story Card (Glassmorphism & Neon) */}
          <div className="md:col-span-7 flex">
            <div
              className="p-6 flex-1 flex flex-col justify-between gap-6 relative overflow-hidden pixel-glass-card"
              style={{
                borderColor: charData.colors.secondary,
                boxShadow: `0 0 20px ${charData.colors.secondary}1a`,
              }}
            >
              {/* Backglow element */}
              <div
                className="absolute -right-24 -bottom-24 w-64 h-64 rounded-full filter blur-[80px] pointer-events-none opacity-20"
                style={{ background: charData.colors.accent }}
              />

              {/* Header */}
              <div>
                <div className="flex items-center justify-between border-b border-line pb-4 mb-4">
                  <div>
                    <span className="text-[10px] text-muted block uppercase tracking-widest">
                      CHRONICLE CARD
                    </span>
                    <h2
                      className="text-2xl tracking-[0.15em]"
                      style={{ color: charData.colors.secondary }}
                    >
                      {charData.name}
                    </h2>
                  </div>
                  <div className="flex gap-2">
                    <span
                      className="rarity-badge px-2 py-0.5 text-xs rounded border"
                      style={{
                        borderColor: charData.colors.accent,
                        color: charData.colors.accent,
                        backgroundColor: `${charData.colors.accent}12`,
                      }}
                    >
                      {charData.element}
                    </span>
                    <span className="rarity-badge rarity-badge--common px-2 py-0.5 text-xs">
                      {charData.personality}
                    </span>
                  </div>
                </div>

                {/* Profile Stats */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <StatBar
                    label={<span className="text-muted">HP</span>}
                    value={<span style={{ color: charData.colors.secondary }}>{charData.stats.hp}</span>}
                    barColor={charData.colors.secondary}
                    baseColor={charData.colors.primary}
                    widthPct={charData.stats.hp}
                  />
                  <StatBar
                    label={<span className="text-muted">ATK</span>}
                    value={<span style={{ color: charData.colors.accent }}>{charData.stats.atk}</span>}
                    barColor={charData.colors.accent}
                    baseColor={charData.colors.primary}
                    widthPct={charData.stats.atk}
                  />
                  <StatBar
                    label={<span className="text-muted">DEF</span>}
                    value={<span className="text-ink">{charData.stats.def}</span>}
                    barColor="#eef1ff"
                    baseColor={charData.colors.primary}
                    widthPct={charData.stats.def}
                  />
                  <StatBar
                    label={<span className="text-muted">SPD</span>}
                    value={<span style={{ color: charData.colors.secondary }}>{charData.stats.spd}</span>}
                    barColor={charData.colors.secondary}
                    baseColor={charData.colors.primary}
                    widthPct={charData.stats.spd}
                  />
                </div>

                {/* Skill info */}
                <div className="mb-6 bg-bg/50 p-4 border border-line">
                  <span className="text-[10px] text-muted block uppercase tracking-widest mb-1">
                    SPECIAL SKILL
                  </span>
                  <p
                    className="text-sm tracking-[0.2em]"
                    style={{ color: charData.colors.accent }}
                  >
                    🔥 {charData.skill}
                  </p>
                </div>

                {/* Story text */}
                <div>
                  <span className="text-[10px] text-muted block uppercase tracking-widest mb-2">
                    BIOGRAPHY & DESTINY
                  </span>
                  <p className="text-xs text-muted leading-6 bg-bg/30 p-4 border border-line/50 rounded-none">
                    {charData.story}
                  </p>
                </div>
              </div>

              {/* Card Footer */}
              <div className="border-t border-line/50 pt-4 flex justify-between items-center text-[10px] text-muted">
                <span>CLASS: {charData.className.toUpperCase()}</span>
                <span>SEED HASH: #{charData.address.slice(0, 8)}...</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
