'use client';

import { useState, useEffect, useRef } from 'react';
import {
  generateCharacterData,
  computeFrontView,
  type CharacterData,
} from '@/lib/skinGenerator';
import { drawBackground, spawnParticle, updateAndDrawParticles, drawAngelWings, drawFrontView, downloadSkinPng, downloadCanvasPng, type Particle } from './avatarCanvas';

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
  const [charData, setCharData] = useState<CharacterData | null>(null);
  const [isGenerating, setIsGenerating] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Initial generation on mount with a default address
  useEffect(() => {
    const t = setTimeout(() => {
      setCharData(generateCharacterData(DEFAULT_ADDR, 6));
      setIsGenerating(false);
    }, 600);
    return () => clearTimeout(t);
  }, []);

  const handleGenerate = (targetAddr = address) => {
    if (!targetAddr.trim()) return;
    setIsGenerating(true);
    // Simulate generation delay for visual effect
    setTimeout(() => {
      const data = generateCharacterData(targetAddr, 6);
      setCharData(data);
      setIsGenerating(false);
    }, 600);
  };

  // Canvas animation logic
  useEffect(() => {
    if (!charData || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    const particles: Particle[] = [];
    const { element, skinPixels, colors } = charData;
    const stage = 6; // Use stage 6 for generator preview (Fully unlocked + wings)
    const view = computeFrontView(skinPixels, stage);

    const render = () => {
      time += 1;
      ctx.clearRect(0, 0, 128, 128);

      // 1. Draw element background & grid
      drawBackground(ctx, element);

      // 2. Generate particles based on element
      spawnParticle(particles, time, stage, element, colors);

      // Update & Draw particles
      updateAndDrawParticles(ctx, particles, time, stage, element);

      // 3. Draw character正面モデル (16x32)
      const bounceY = Math.floor(time / 25) % 2 === 0 ? 0 : 1;

      // 2.5 Draw Stage 6 Angel Wings (Behind character, before drawing it)
      drawAngelWings(ctx, time, bounceY);

      const scale = 4;
      const offsetX = 32;
      const offsetY = 0 + bounceY * 2;

      drawFrontView(ctx, view, offsetX, offsetY, scale);

      if (element === 'Glitch' && Math.random() < 0.08) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.fillRect(0, Math.random() * 120, 128, Math.random() * 10 + 2);
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [charData]);

  // Downloader for 64x64 Minecraft Skin
  const downloadSkin = () => {
    if (!charData) return;
    downloadSkinPng(charData.skinPixels, `${charData.name}_minecraft_skin.png`);
  };

  // Downloader for 128x128 Avatar
  const downloadAvatar = () => {
    if (!charData || !canvasRef.current) return;
    downloadCanvasPng(canvasRef.current, `${charData.name}_avatar.png`);
  };

  return (
    <div className="w-full max-w-4xl flex flex-col gap-8 fade-in">
      <div className="flex flex-col md:flex-row gap-6 items-center justify-between bg-surface p-6 pixel-frame">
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
            <div className="pixel-frame p-6 flex flex-col items-center justify-center bg-surface-2 relative">
              <div className="absolute top-3 left-3 flex gap-2">
                <span className="text-[10px] bg-bg px-2 py-0.5 border border-line text-muted">
                  64x64 MC SKIN BASE
                </span>
                <span className="text-[10px] bg-accent-dim/40 px-2 py-0.5 border border-accent text-accent">
                  128x128 RENDER
                </span>
              </div>

              {/* Render Canvas */}
              <div className="w-64 h-64 border-4 border-line relative mt-4 overflow-hidden pet-screen shadow-2xl flex items-center justify-center">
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
              <p className="text-[10px] text-muted mt-3 text-center">
                ※ Skin is fully compatible with Minecraft. Import it to play!
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: Story Card (Glassmorphism & Neon) */}
          <div className="md:col-span-7 flex">
            <div
              className="pixel-frame p-6 flex-1 flex flex-col justify-between gap-6 relative overflow-hidden"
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
                      className="text-2xl font-bold tracking-wider"
                      style={{ color: charData.colors.secondary }}
                    >
                      {charData.name}
                    </h2>
                  </div>
                  <div className="flex gap-2">
                    <span
                      className="rarity-badge font-bold px-2 py-0.5 text-xs rounded border"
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
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted">HP</span>
                      <span style={{ color: charData.colors.secondary }}>
                        {charData.stats.hp}
                      </span>
                    </div>
                    <div className="stat-bar-track">
                      <div
                        className="stat-bar-fill"
                        style={{
                          width: `${(charData.stats.hp / 100) * 100}%`,
                          background: `repeating-linear-gradient(90deg, ${charData.colors.secondary} 0px, ${charData.colors.secondary} 6px, ${charData.colors.primary} 6px, ${charData.colors.primary} 8px)`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted">ATK</span>
                      <span style={{ color: charData.colors.accent }}>
                        {charData.stats.atk}
                      </span>
                    </div>
                    <div className="stat-bar-track">
                      <div
                        className="stat-bar-fill"
                        style={{
                          width: `${(charData.stats.atk / 100) * 100}%`,
                          background: `repeating-linear-gradient(90deg, ${charData.colors.accent} 0px, ${charData.colors.accent} 6px, ${charData.colors.primary} 6px, ${charData.colors.primary} 8px)`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted">DEF</span>
                      <span className="text-ink">{charData.stats.def}</span>
                    </div>
                    <div className="stat-bar-track">
                      <div
                        className="stat-bar-fill"
                        style={{
                          width: `${(charData.stats.def / 100) * 100}%`,
                          background: `repeating-linear-gradient(90deg, #eef1ff 0px, #eef1ff 6px, ${charData.colors.primary} 6px, ${charData.colors.primary} 8px)`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted">SPD</span>
                      <span style={{ color: charData.colors.secondary }}>
                        {charData.stats.spd}
                      </span>
                    </div>
                    <div className="stat-bar-track">
                      <div
                        className="stat-bar-fill"
                        style={{
                          width: `${(charData.stats.spd / 100) * 100}%`,
                          background: `repeating-linear-gradient(90deg, ${charData.colors.secondary} 0px, ${charData.colors.secondary} 6px, ${charData.colors.primary} 6px, ${charData.colors.primary} 8px)`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Skill info */}
                <div className="mb-6 bg-bg/50 p-4 border border-line">
                  <span className="text-[10px] text-muted block uppercase tracking-widest mb-1">
                    SPECIAL SKILL
                  </span>
                  <p
                    className="text-sm font-bold tracking-wider"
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
