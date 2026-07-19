'use client';

import { useEffect, useRef } from 'react';
import { colorToStyle, type Color } from '@/lib/skinGenerator';

interface Props {
  address: string;
  name: string;
  element: string;
  className: string;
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
  address,
  name,
  element,
  className,
  colors,
  skinPixels,
  stage,
  rarity,
  primaryStat,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    interface Particle {
      x: number;
      y: number;
      size: number;
      vy: number;
      color: string;
      life: number;
      maxLife: number;
    }
    const particles: Particle[] = [];

    const render = () => {
      time += 1;
      ctx.clearRect(0, 0, 128, 128);

      // 1. Draw element background
      const grad = ctx.createLinearGradient(0, 0, 128, 128);
      if (element === 'Cyber') {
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

      // 2. Generate particles based on element (frequency scales with stage)
      const particleInterval = stage === 6 ? 3 : Math.max(2, 12 - stage);
      if (time % particleInterval === 0) {
        let pColor = colors.secondary;
        if (Math.random() > 0.5) pColor = colors.accent;
        
        let px = Math.random() * 120 + 4;
        let py = 130;
        let pSize = Math.random() * 3 + 1;
        let pVy = -(Math.random() * 0.8 + 0.4);
        let pVx = 0;
        let pAngle = Math.random() * Math.PI * 2;
        let pRadius = Math.random() * 30 + 50;

        if (stage === 6) {
          // Angel Feather: drops from top
          py = -10;
          pVy = Math.random() * 0.4 + 0.3; // slow descend
          pColor = '#ffffff';
          if (Math.random() > 0.6) pColor = '#fbbf24';
          pSize = Math.random() * 3 + 2;
        } else if (element === 'Void') {
          // Spawn at outer radius for galaxy spiral
          pRadius = 60 + Math.random() * 20;
          px = 64 + Math.cos(pAngle) * pRadius;
          py = 64 + Math.sin(pAngle) * pRadius;
        } else if (element === 'Solana') {
          // Leaf falling from top
          py = -10;
          pVy = Math.random() * 0.4 + 0.5;
          pSize = Math.random() * 4 + 2;
        } else if (element === 'Glitch') {
          // Spawn around center foot
          px = 64 + (Math.random() - 0.5) * 16;
          py = 100 + (Math.random() - 0.5) * 16;
          pRadius = 2 + Math.random() * 6;
          pVy = 0;
        }

        particles.push({
          x: px,
          y: py,
          size: pSize,
          vy: pVy,
          vx: pVx,
          color: pColor,
          life: 0,
          maxLife: stage === 6 ? Math.random() * 120 + 120 : (element === 'Void' ? 120 : Math.random() * 80 + 40),
          angle: pAngle,
          radius: pRadius
        } as any);
      }

      // Update & Draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i] as any;
        p.life += 1;
        
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        // Behavior by Element / Stage
        if (stage === 6) {
          // Angel Feather float down with swing
          p.y += p.vy;
          p.x += Math.sin(time * 0.04 + p.life * 0.02) * 0.5;
          if (p.y > 140) {
            particles.splice(i, 1);
            continue;
          }
        } else if (element === 'Inferno') {
          // Flame float up with slight heat wave sway
          p.y += p.vy;
          p.x += Math.sin(time * 0.06 + p.life * 0.05) * 0.3;
          if (p.y < -10) {
            particles.splice(i, 1);
            continue;
          }
        } else if (element === 'Cyber') {
          // Cyber straight up
          p.y += p.vy;
          if (p.y < -10) {
            particles.splice(i, 1);
            continue;
          }
        } else if (element === 'Void') {
          // Spiral inwards to center
          p.radius -= 0.5;
          p.angle += 0.03;
          p.x = 64 + Math.cos(p.angle) * p.radius;
          p.y = 64 + Math.sin(p.angle) * p.radius;
          if (p.radius < 5) {
            particles.splice(i, 1);
            continue;
          }
        } else if (element === 'Solana') {
          // Leaf drift down
          p.y += p.vy;
          p.x += Math.sin(time * 0.03 + p.life * 0.03) * 0.6;
          if (p.y > 140) {
            particles.splice(i, 1);
            continue;
          }
        } else if (element === 'Glitch') {
          // Pulse outwards in circle from center bottom
          p.radius += 0.8;
          p.x = 64 + Math.cos(p.angle) * p.radius;
          p.y = 95 + Math.sin(p.angle) * p.radius;
        }

        ctx.fillStyle = p.color;
        ctx.globalAlpha = 1 - p.life / p.maxLife;

        // Custom particle shapes
        if (stage === 6) {
          // Feather: tiny leaf-like path
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size, p.size / 2, Math.PI / 4 + Math.sin(time * 0.02) * 0.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (element === 'Solana') {
          // Leaf shape
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size, p.size / 2.5, Math.sin(time * 0.03 + p.life * 0.02) * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (element === 'Glitch') {
          // Cyber squares / lines
          ctx.fillRect(p.x, p.y, p.size * 2, p.size);
        } else if (element === 'Inferno') {
          // Flame circles
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Default squares
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }
      ctx.globalAlpha = 1.0;

      // 3. Draw character正面モデル (16x32)
      const bounceY = Math.floor(time / 25) % 2 === 0 ? 0 : 1;

      // 2.5 Draw Stage 6 Angel Wings (Behind character, before drawing it)
      if (stage === 6) {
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
      }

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
              
              // Head Overlay (Hat) unlocks at stage 6+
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
              
              // Body Overlay (Jacket) unlocks at stage 4+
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
              
              // Arm Overlay (Left Sleeve) unlocks at stage 2+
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
              
              // Arm Overlay (Right Sleeve) unlocks at stage 2+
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
              
              // Leg Overlay (Left Pants) unlocks at stage 2+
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
              
              // Leg Overlay (Right Pants) unlocks at stage 2+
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
  }, [element, skinPixels, colors, stage]);

  const downloadSkin = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgData = ctx.createImageData(64, 64);
    for (let i = 0; i < skinPixels.length; i++) {
      imgData.data[i] = skinPixels[i];
    }
    ctx.putImageData(imgData, 0, 0);

    const link = document.createElement('a');
    link.download = `${name}_minecraft_skin.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const downloadAvatar = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `${name}_avatar.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const speed = stage >= 6 ? 'fast' : stage >= 5 ? 'medium' : 'slow';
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
