'use client';

import { useEffect, useState, useMemo } from 'react';
import type { Rarity } from '@/lib/types';

interface Props {
  svgHtml: string;
  /** Evolution stage (0-7) — higher stages get more particles */
  stage: number;
  rarity: Rarity;
  primaryStat: 'strength' | 'charm' | 'vitality' | 'wisdom' | 'curiosity';
}

function makeParticles(stage: number, count: number) {
  const particles: { px: number; py: number; color: string; delay: number }[] = [];
  const colors = ['var(--accent)', 'var(--amber)', 'var(--ink)', 'var(--accent)'];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * 2 * Math.PI;
    // Use a simple deterministic pseudo-random generator based on i to avoid SSR hydration mismatches
    const pseudoRandom = (Math.abs(Math.sin((i + 1) * 12.9898)) * 43758.5453) % 1;
    const r = 30 + pseudoRandom * 30;
    particles.push({
      px: Math.cos(angle) * r,
      py: Math.sin(angle) * r,
      color: colors[i % colors.length],
      delay: i * 30,
    });
  }
  return particles;
}

/**
 * Animated character viewport with entrance animation and optional
 * particle burst for evolved stages. Renders the SVG with glow effects.
 */
export function CharacterDisplay({ svgHtml, stage, rarity, primaryStat }: Props) {
  const [showParticles, setShowParticles] = useState(true);
  const particleCount = stage >= 5 ? 16 : stage >= 3 ? 10 : stage >= 1 ? 6 : 0;
  const particles = useMemo(() => makeParticles(stage, particleCount), [stage, particleCount]);

  useEffect(() => {
    if (particleCount > 0) {
      const timer = setTimeout(() => setShowParticles(false), 900);
      return () => clearTimeout(timer);
    }
  }, [particleCount]);

  // Determine speed and classes for the combined glow effect (stage >= 3)
  const speed = 'slow';
  const glowClasses = stage >= 3
    ? `glow-active glow-rarity-${rarity} glow-speed-${speed} glow-style-${primaryStat}`
    : '';

  return (
    <div
      className={`pet-screen w-full aspect-square p-6 flex items-center justify-center relative overflow-hidden ${glowClasses}`}
    >
      {/* Particle burst */}
      {showParticles && particles.map((p, i) => (
        <span
          key={i}
          className="particle"
          style={{
            '--px': `${p.px}px`,
            '--py': `${p.py}px`,
            background: p.color,
            animationDelay: `${p.delay}ms`,
            top: '50%',
            left: '50%',
          } as React.CSSProperties}
        />
      ))}

      {/* Character SVG with entrance animation */}
      <div
        className="char-entrance pet-idle w-full h-full flex items-center justify-center"
        dangerouslySetInnerHTML={{ __html: svgHtml }}
      />
    </div>
  );
}
