import { colorToStyle, computeFrontView, ANCIENT_STAGE, type Color } from '@/lib/skinGenerator';

export interface Particle {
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

/** element 名 → 明るいキャンディポップ背景グラデの [start, end] */
export function elementGradient(element: string): [string, string] {
  if (element.startsWith('Angel')) return ['#fffef5', '#fde047'];
  if (element === 'Cyber') return ['#38bdf8', '#818cf8'];
  if (element === 'Void') return ['#7c3aed', '#f472b6'];
  if (element === 'Inferno') return ['#fb923c', '#facc15'];
  if (element === 'Solana') return ['#2dd4bf', '#a78bfa'];
  return ['#f472b6', '#38bdf8']; // Glitch / fallback
}

export function drawBackground(ctx: CanvasRenderingContext2D, element: string): void {
  const gradColors = elementGradient(element);
  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, gradColors[0]);
  grad.addColorStop(1, gradColors[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  // Playful polka-dots pattern
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  for (let x = 8; x < 128; x += 16) {
    for (let y = 8; y < 128; y += 16) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle clean retro cyber grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 128; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }
}

export function spawnParticle(
  particles: Particle[],
  time: number,
  stage: number,
  element: string,
  colors: { secondary: string; accent: string }
): void {
  const particleInterval = stage === ANCIENT_STAGE ? 3 : Math.max(2, 12 - stage);
  if (time % particleInterval !== 0) return;

  let pColor = colors.secondary;
  if (Math.random() > 0.5) pColor = colors.accent;
  
  let px = Math.random() * 120 + 4;
  let py = 130;
  let pSize = Math.random() * 3 + 1;
  let pVy = -(Math.random() * 0.8 + 0.4);
  const pVx = 0;
  const pAngle = Math.random() * Math.PI * 2;
  let pRadius = Math.random() * 30 + 50;

  if (stage === ANCIENT_STAGE) {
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
    maxLife: stage === ANCIENT_STAGE ? Math.random() * 120 + 120 : (element === 'Void' ? 120 : Math.random() * 80 + 40),
    angle: pAngle,
    radius: pRadius
  });
}

export function updateAndDrawParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  time: number,
  stage: number,
  element: string
): void {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += 1;
    
    if (p.life >= p.maxLife) {
      particles.splice(i, 1);
      continue;
    }

    // Behavior by Element / Stage
    if (stage === ANCIENT_STAGE) {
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
    if (stage === ANCIENT_STAGE) {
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
      // Cheerful sparkle / 4-point star for Cyber & other elements
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1, p.size * 0.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(p.x - p.size, p.y - 0.5, p.size * 2, 1);
      ctx.fillRect(p.x - 0.5, p.y - p.size, 1, p.size * 2);
    }
  }
  ctx.globalAlpha = 1.0;
}

export function drawAngelWings(
  ctx: CanvasRenderingContext2D,
  time: number,
  bounceY: number
): void {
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

export function drawFrontView(
  ctx: CanvasRenderingContext2D,
  view: (Color | null)[][],
  offsetX: number,
  offsetY: number,
  scale: number
): void {
  for (let ay = 0; ay < 32; ay++) {
    for (let ax = 0; ax < 16; ax++) {
      const c = view[ay][ax];
      if (!c) continue;
      ctx.fillStyle = colorToStyle(c);
      ctx.fillRect(offsetX + ax * scale, offsetY + ay * scale, scale, scale);
    }
  }
}

export function downloadSkinPng(skinPixels: number[], filename: string): void {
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
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/**
 * Downloads a 128x128 avatar PNG rendered on an offscreen canvas.
 * Works even when 3D mode is active.
 */
export function downloadAvatarPng(
  opts: {
    skinPixels: number[];
    element: string;
    colors: { primary: string; secondary: string; accent: string };
    stage: number;
  },
  filename: string,
): void {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const view = computeFrontView(opts.skinPixels, opts.stage);

  // 1. Draw element background & grid
  drawBackground(ctx, opts.element);

  // 2. Draw Stage 6 Angel Wings if ancient
  if (opts.stage === ANCIENT_STAGE) {
    drawAngelWings(ctx, 0, 0);
  }

  // 3. Draw character front view (16x32) at scale 4, centered
  const scale = 4;
  const offsetX = 32;
  const offsetY = 0;
  drawFrontView(ctx, view, offsetX, offsetY, scale);

  downloadCanvasPng(canvas, filename);
}

/**
 * Start the shared avatar render loop on a canvas.
 * Returns a cleanup function that cancels the animation frame.
 */
export function startAvatarAnimation(
  canvas: HTMLCanvasElement,
  opts: {
    skinPixels: number[];
    element: string;
    colors: { primary: string; secondary: string; accent: string };
    stage: number;
  },
): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const view = computeFrontView(opts.skinPixels, opts.stage);
  let time = 0;
  let frame: number | null = null;
  const particles: Particle[] = [];

  const render = () => {
    time += 1;
    ctx.clearRect(0, 0, 128, 128);

    // 1. Draw element background & grid
    drawBackground(ctx, opts.element);

    // 2. Generate particles based on element
    spawnParticle(particles, time, opts.stage, opts.element, opts.colors);

    // Update & Draw particles
    updateAndDrawParticles(ctx, particles, time, opts.stage, opts.element);

    // 3. Draw character正面モデル (16x32) with lively bounce & natural blink
    const bounceY = Math.sin(time * 0.08) > 0.3 ? 1 : 0;

    // 2.5 Draw Stage 6 Angel Wings (Behind character, before drawing it)
    if (opts.stage === ANCIENT_STAGE) {
      drawAngelWings(ctx, time, bounceY);
    }

    const scale = 4;
    const offsetX = 32;
    const offsetY = 0 + bounceY * 2;

    drawFrontView(ctx, view, offsetX, offsetY, scale);

    // Natural occasional blink (4 frames every 160 frames)
    const isBlinking = time % 160 < 4;
    if (isBlinking) {
      // Cover eye pixels with eyelid skin tone derived from cheek
      const cheekColor = view[6]?.[5] ?? view[6]?.[6];
      if (cheekColor) {
        ctx.fillStyle = colorToStyle(cheekColor);
        // Left eye (x=5,6, y=5) & Right eye (x=9,10, y=5)
        ctx.fillRect(offsetX + 5 * scale, offsetY + 5 * scale, 2 * scale, scale);
        ctx.fillRect(offsetX + 9 * scale, offsetY + 5 * scale, 2 * scale, scale);
      }
    }

    if (opts.element === 'Glitch' && Math.random() < 0.08) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.fillRect(0, Math.random() * 120, 128, Math.random() * 10 + 2);
    }

    frame = requestAnimationFrame(render);
  };

  render();

  return () => {
    if (frame !== null) cancelAnimationFrame(frame);
  };
}
