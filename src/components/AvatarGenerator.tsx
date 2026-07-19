'use client';

import { useState, useEffect, useRef } from 'react';
import {
  generateCharacterData,
  colorToStyle,
  type CharacterData,
  type Color,
} from '@/lib/skinGenerator';

// Helper to generate a random Solana address for demo
function generateRandomAddress(): string {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < 44; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

const DEFAULT_ADDR = 'SolPetPlayDeterminismAddr1111111111111111';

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
    interface Particle {
      x: number;
      y: number;
      size: number;
      vy: number;
      vx: number;
      color: string;
      life: number;
      maxLife: number;
      angle: number;
      radius: number;
    }
    const particles: Particle[] = [];
    const { element, skinPixels, colors } = charData;
    const stage = 6; // Use stage 6 for generator preview (Fully unlocked + wings)

    const render = () => {
      time += 1;
      ctx.clearRect(0, 0, 128, 128);

      // 1. Draw element background
      const grad = ctx.createLinearGradient(0, 0, 128, 128);
      if (element.startsWith('Angel')) {
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(1, '#fbbf24');
      } else if (element === 'Cyber') {
        grad.addColorStop(0, '#0f172a');
        grad.addColorStop(1, '#0891b2');
      } else if (element === 'Void') {
        grad.addColorStop(0, '#1e1b4b');
        grad.addColorStop(1, '#6d28d9');
      } else if (element === 'Inferno') {
        grad.addColorStop(0, '#450a0a');
        grad.addColorStop(1, '#c2410c');
      } else if (element === 'Solana') {
        grad.addColorStop(0, '#022c22');
        grad.addColorStop(1, '#14f195');
      } else {
        // Glitch
        grad.addColorStop(0, '#000000');
        grad.addColorStop(1, '#4c0519');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);

      // Draw cyber grids for background vibe
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < 128; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 128);
        ctx.stroke();
      }
      for (let y = 0; y < 128; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(128, y);
        ctx.stroke();
      }

      // 2. Generate particles based on element
      const particleInterval = 3; // fast particle flow for stage 6
      if (time % particleInterval === 0) {
        let pColor = colors.secondary;
        if (Math.random() > 0.5) pColor = colors.accent;
        
        const px = Math.random() * 120 + 4;
        let py = 130;
        let pSize = Math.random() * 3 + 1;
        let pVy = -(Math.random() * 0.8 + 0.4);
        const pVx = 0;
        const pAngle = Math.random() * Math.PI * 2;
        const pRadius = Math.random() * 30 + 50;

        if (stage === 6) {
          // Angel Feather: drops from top
          py = -10;
          pVy = Math.random() * 0.4 + 0.3; // slow descend
          pColor = '#ffffff';
          if (Math.random() > 0.6) pColor = '#fbbf24';
          pSize = Math.random() * 3 + 2;
        }

        particles.push({
          x: px,
          y: py,
          size: pSize,
          vy: pVy,
          vx: pVx,
          color: pColor,
          life: 0,
          maxLife: Math.random() * 120 + 120,
          angle: pAngle,
          radius: pRadius
        });
      }

      // Update & Draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        // Behavior (Angel Feather float down with swing)
        p.y += p.vy;
        p.x += Math.sin(time * 0.04 + p.life * 0.02) * 0.5;
        if (p.y > 140) {
          particles.splice(i, 1);
          continue;
        }

        ctx.fillStyle = p.color;
        ctx.globalAlpha = 1 - p.life / p.maxLife;

        // Feather shape
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size, p.size / 2, Math.PI / 4 + Math.sin(time * 0.02) * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1.0;

      // 2.5 Draw Stage 6 Angel Wings (Behind character, before drawing it)
      const bounceY = Math.floor(time / 25) % 2 === 0 ? 0 : 1;
      const wingSwing = Math.sin(time * 0.06) * 4;
      ctx.save();
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 12;

      // Left Wing
      const leftGrad = ctx.createLinearGradient(48, 48, 8, 24);
      leftGrad.addColorStop(0, '#ffffff');
      leftGrad.addColorStop(0.5, '#fbbf24');
      leftGrad.addColorStop(1, '#ea580c');
      ctx.fillStyle = leftGrad;
      ctx.beginPath();
      ctx.moveTo(48, 40 + bounceY * 2);
      ctx.lineTo(8, 20 + wingSwing + bounceY * 2);
      ctx.lineTo(16, 68 + wingSwing + bounceY * 2);
      ctx.lineTo(48, 64 + bounceY * 2);
      ctx.closePath();
      ctx.fill();

      // Right Wing
      const rightGrad = ctx.createLinearGradient(80, 48, 120, 24);
      rightGrad.addColorStop(0, '#ffffff');
      rightGrad.addColorStop(0.5, '#fbbf24');
      rightGrad.addColorStop(1, '#ea580c');
      ctx.fillStyle = rightGrad;
      ctx.beginPath();
      ctx.moveTo(80, 40 + bounceY * 2);
      ctx.lineTo(120, 20 + wingSwing + bounceY * 2);
      ctx.lineTo(112, 68 + wingSwing + bounceY * 2);
      ctx.lineTo(80, 64 + bounceY * 2);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // 3. Draw character正面モデル (16x32)
      const getSkinPixel = (sx: number, sy: number): Color => {
        if (sx < 0 || sx >= 64 || sy < 0 || sy >= 64) {
          return { r: 0, g: 0, b: 0, a: 0 };
        }
        const idx = (sy * 64 + sx) * 4;
        return {
          r: skinPixels[idx],
          g: skinPixels[idx + 1],
          b: skinPixels[idx + 2],
          a: skinPixels[idx + 3],
        };
      };

      const scale = 4;
      const offsetX = 32;
      const offsetY = 0 + bounceY * 2;

      for (let ay = 0; ay < 32; ay++) {
        for (let ax = 0; ax < 16; ax++) {
          let pixelColor: Color = { r: 0, g: 0, b: 0, a: 0 };

          if (ay < 8) {
            // Head
            if (ax >= 4 && ax < 12) {
              const sx = 8 + (ax - 4);
              const sy = 8 + ay;
              pixelColor = getSkinPixel(sx, sy);
              
              // Head Overlay (Hat)
              if (stage >= 6) {
                const osx = 40 + (ax - 4);
                const osy = 8 + ay;
                const overlay = getSkinPixel(osx, osy);
                if (overlay.a > 0) {
                  pixelColor = overlay;
                }
              }
            }
          } else if (ay < 20) {
            // Body and Arms
            const bodyY = ay - 8;
            if (ax >= 4 && ax < 12) {
              // Torso
              const sx = 20 + (ax - 4);
              const sy = 20 + bodyY;
              pixelColor = getSkinPixel(sx, sy);
              
              // Body Overlay (Jacket)
              if (stage >= 4) {
                const osx = 20 + (ax - 4);
                const osy = 36 + bodyY;
                const overlay = getSkinPixel(osx, osy);
                if (overlay.a > 0) {
                  pixelColor = overlay;
                }
              }
            } else if (ax < 4) {
              // Left Arm
              const sx = 36 + ax;
              const sy = 52 + bodyY;
              pixelColor = getSkinPixel(sx, sy);
              
              // Arm Overlay (Left Sleeve)
              if (stage >= 2) {
                const osx = 52 + ax;
                const osy = 52 + bodyY;
                const overlay = getSkinPixel(osx, osy);
                if (overlay.a > 0) {
                  pixelColor = overlay;
                }
              }
            } else {
              // Right Arm
              const armX = ax - 12;
              const sx = 44 + armX;
              const sy = 20 + bodyY;
              pixelColor = getSkinPixel(sx, sy);
              
              // Arm Overlay (Right Sleeve)
              if (stage >= 2) {
                const osx = 44 + armX;
                const osy = 36 + bodyY;
                const overlay = getSkinPixel(osx, osy);
                if (overlay.a > 0) {
                  pixelColor = overlay;
                }
              }
            }
          } else {
            // Legs
            const legY = ay - 20;
            if (ax >= 4 && ax < 8) {
              // Left Leg
              const sx = 20 + (ax - 4);
              const sy = 52 + legY;
              pixelColor = getSkinPixel(sx, sy);
              
              // Leg Overlay (Left Pants)
              if (stage >= 2) {
                const osx = 4 + (ax - 4);
                const osy = 52 + legY;
                const overlay = getSkinPixel(osx, osy);
                if (overlay.a > 0) {
                  pixelColor = overlay;
                }
              }
            } else if (ax >= 8 && ax < 12) {
              // Right Leg
              const legX = ax - 8;
              const sx = 4 + legX;
              const sy = 20 + legY;
              pixelColor = getSkinPixel(sx, sy);
              
              // Leg Overlay (Right Pants)
              if (stage >= 2) {
                const osx = 4 + legX;
                const osy = 36 + legY;
                const overlay = getSkinPixel(osx, osy);
                if (overlay.a > 0) {
                  pixelColor = overlay;
                }
              }
            }
          }

          if (pixelColor.a > 0) {
            ctx.fillStyle = colorToStyle(pixelColor);
            ctx.fillRect(
              offsetX + ax * scale,
              offsetY + ay * scale,
              scale,
              scale
            );
          }
        }
      }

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
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgData = ctx.createImageData(64, 64);
    for (let i = 0; i < charData.skinPixels.length; i++) {
      imgData.data[i] = charData.skinPixels[i];
    }
    ctx.putImageData(imgData, 0, 0);

    const link = document.createElement('a');
    link.download = `${charData.name}_minecraft_skin.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  // Downloader for 128x128 Avatar
  const downloadAvatar = () => {
    if (!charData || !canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `${charData.name}_avatar.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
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
