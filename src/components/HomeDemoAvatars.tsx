'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BitCard } from '@/components/ui/8bit';
import { AvatarViewer3D } from './AvatarViewer3D';

export interface HomeDemoAvatarItem {
  address: string;
  label: string;
  level: number;
  stage: number;
  rarity: string;
  name: string;
  element: string;
  elementLabel: string;
  className: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  skinPixels: number[];
  svg: string;
}

export function HomeDemoAvatars({
  heading,
  demos,
  locale,
}: {
  heading: string;
  demos: HomeDemoAvatarItem[];
  locale: 'ja' | 'en';
}) {
  const [mode, setMode] = useState<'3D' | '2D'>('3D');

  return (
    <section className="w-full max-w-4xl fade-in">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-muted text-xs tracking-[0.25em]">— {heading} —</h2>
        <div
          role="group"
          aria-label={locale === 'en' ? 'Switch avatar display mode' : 'アバター表示モード切替'}
          className="flex items-center border-2 border-line bg-bg p-0.5"
        >
          <button
            type="button"
            onClick={() => setMode('3D')}
            aria-pressed={mode === '3D'}
            className={`px-2.5 py-0.5 text-[10px] font-arcade transition-colors ${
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
            className={`px-2.5 py-0.5 text-[10px] font-arcade transition-colors ${
              mode === '2D'
                ? 'bg-accent text-bg font-bold'
                : 'text-muted hover:text-ink'
            }`}
          >
            2D
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {demos.map((d) => (
          <BitCard key={d.address} className="p-4 h-full">
            <div className="flex flex-col items-center gap-3 h-full justify-between">
              <div className="pet-screen w-32 h-32 relative overflow-hidden flex items-center justify-center">
                {mode === '3D' ? (
                  <AvatarViewer3D
                    name={d.name}
                    element={d.element}
                    colors={d.colors}
                    skinPixels={d.skinPixels}
                    stage={d.stage}
                    rarity={d.rarity}
                    onWebGLUnavailable={() => setMode('2D')}
                  />
                ) : (
                  <div
                    className="w-full h-full p-2 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                    dangerouslySetInnerHTML={{ __html: d.svg }}
                  />
                )}
              </div>

              <Link
                href={`/w/${d.address}`}
                className="w-full text-center group"
              >
                <p className="text-xs text-accent group-hover:underline">
                  Lv.{d.level} {d.elementLabel} {d.className}
                </p>
                <p className="text-xs text-muted mt-1 leading-5">{d.label}</p>
                <span className="mt-2 inline-block border border-line-dim bg-bg px-2 py-0.5 text-[10px] text-ink group-hover:border-accent group-hover:text-accent">
                  {locale === 'en' ? 'OPEN SHEET ▶' : 'ステータスを見る ▶'}
                </span>
              </Link>
            </div>
          </BitCard>
        ))}
      </div>
    </section>
  );
}
