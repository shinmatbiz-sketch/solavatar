'use client';

import { useState } from 'react';
import Link from 'next/link';
import { generateAvatarSvg, generateCharacterData } from '@/lib/skinGenerator';

const RARITIES = [
  { key: 'common', label: 'Common (コモン)', color: 'rgba(138, 142, 155, 0.25)' },
  { key: 'rare', label: 'Rare (レア)', color: 'rgba(59, 130, 246, 0.55)' },
  { key: 'epic', label: 'Epic (エピック)', color: 'rgba(168, 85, 247, 0.7)' },
  { key: 'legend', label: 'Legend (レジェンド)', color: 'rgba(234, 179, 8, 0.85)' },
];

const STYLES = [
  { key: 'strength', label: 'ちから (DeFi) ➔ 炎のオーラ' },
  { key: 'charm', label: 'みりょく (NFT) ➔ ネオングリッチ' },
  { key: 'vitality', label: 'たいりょく (Stake) ➔ 心臓の鼓動' },
  { key: 'wisdom', label: 'ちえ (Age) ➔ 賢者の波動' },
  { key: 'curiosity', label: 'こうきしん (多種) ➔ カオス・ドリフト' },
];

export default function PreviewPage() {
  const [speed, setSpeed] = useState<'slow' | 'medium' | 'fast'>('slow');

  // Pre-generate addresses that map to different character styles for the grid
  // Using deterministic inputs so we get varied avatars
  const getDemoAddress = (rarityKey: string, styleKey: string) => {
    return `previewWalletSeed_${rarityKey}_${styleKey}`;
  };

  return (
    <main className="min-h-screen bg-bg text-ink p-8 font-sans relative">
      {/* CRT Scanline effect */}
      <div className="fixed inset-0 pointer-events-none z-50 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.1)_0px,rgba(0,0,0,0.1)_1px,transparent_1px,transparent_3px)] radial-gradient(ellipse_at_center,transparent_60%,rgba(4,6,16,0.4)_100%)" />

      <header className="text-center max-w-4xl mx-auto mb-10 flex flex-col items-center">
        <Link
          href="/"
          className="pixel-btn pixel-btn--ghost px-4 py-2 text-xs tracking-wider mb-6 self-start"
        >
          ← HOME
        </Link>
        <p className="text-accent text-xs tracking-[0.4em] mb-2">
          ▚▚ GLOW EFFECT MATRIX ▞▞
        </p>
        <h1 className="text-3xl sm:text-4xl tracking-widest mb-4 font-pixel text-accent">
          オーラエフェクト一覧
        </h1>
        <p className="text-muted text-sm max-w-2xl leading-6">
          アバターが進化（ステージ3以上）した際の背景Blinkエフェクト一覧です。<br />
          <strong>レア度（縦軸: 4種）</strong> ✕ <strong>属性スタイル（横軸: 5種）</strong> の全20パターンを実機アニメーションで確認できます。
        </p>

        {/* Speed Controls */}
        <div className="pixel-frame p-4 bg-surface-2 border-line max-w-md w-full mt-6">
          <p className="text-[10px] text-muted tracking-wider mb-3">
            点滅スピード（進化段階）の一括切り替え
          </p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => setSpeed('slow')}
              className={`pixel-btn flex-1 py-2 text-xs tracking-widest ${
                speed === 'slow' ? 'bg-accent text-bg' : 'pixel-btn--ghost'
              }`}
            >
              SLOW (Stage 3-4)
            </button>
            <button
              onClick={() => setSpeed('medium')}
              className={`pixel-btn flex-1 py-2 text-xs tracking-widest ${
                speed === 'medium' ? 'bg-accent text-bg' : 'pixel-btn--ghost'
              }`}
            >
              MEDIUM (Stage 5-6)
            </button>
            <button
              onClick={() => setSpeed('fast')}
              className={`pixel-btn flex-1 py-2 text-xs tracking-widest ${
                speed === 'fast' ? 'bg-accent text-bg' : 'pixel-btn--ghost'
              }`}
            >
              FAST (Stage 7)
            </button>
          </div>
        </div>
      </header>

      {/* Grid Matrix */}
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {RARITIES.map((rarity) => (
          <section key={rarity.key} className="border-b border-line pb-8">
            <div className="flex items-center gap-4 mb-6">
              <h2 className="text-lg font-bold font-pixel uppercase tracking-widest">
                {rarity.label}
              </h2>
              <span
                className="w-4 h-4 rounded-full border shadow-lg"
                style={{
                  borderColor: rarity.color.replace('0.25', '1').replace('0.55', '1').replace('0.7', '1').replace('0.85', '1'),
                  backgroundColor: rarity.color,
                  boxShadow: `0 0 10px ${rarity.color}`,
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {STYLES.map((style) => {
                const addr = getDemoAddress(rarity.key, style.key);
                const charData = generateCharacterData(addr, 6);
                const svgHtml = generateAvatarSvg(addr, 6); // Show fully equipped stage 6 character
                const glowClass = `glow-active glow-rarity-${rarity.key} glow-speed-${speed} glow-style-${style.key}`;

                return (
                  <div
                    key={style.key}
                    className="pixel-frame p-4 bg-surface flex flex-col items-center gap-3 hover:translate-y-[-2px] transition duration-200"
                  >
                    <div
                      className={`w-36 h-36 border-2 border-line relative overflow-hidden pet-screen flex items-center justify-center ${glowClass}`}
                    >
                      {/* Character SVG inside pet-screen with bounce animation */}
                      <div
                        className="w-24 h-24 flex items-center justify-center pet-idle"
                        dangerouslySetInnerHTML={{ __html: svgHtml }}
                      />
                    </div>
                    <div className="text-center w-full">
                      <p className="text-[10px] text-accent font-pixel truncate">
                        {charData.name}
                      </p>
                      <p className="text-[10px] text-muted mt-1 leading-4">
                        {style.label.split('➔')[0]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
