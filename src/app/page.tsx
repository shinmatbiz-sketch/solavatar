import Link from 'next/link';
import { AddressForm } from '@/components/AddressForm';
import { generateAvatarSvg, generateCharacterData } from '@/lib/skinGenerator';
import {
  DEMO_METRIC_PROFILES,
  DEMO_PROFILES,
  makeDemoHistory,
} from '@/lib/fixtures';
import { aggregateMetrics } from '@/lib/metrics';
import { computeStats } from '@/lib/scoring';

export default function Home() {
  const demos = [
    ...Object.entries(DEMO_PROFILES).map(([address, profile]) => ({
      address,
      label: profile.label,
      stats: computeStats(
        aggregateMetrics(makeDemoHistory(address), new Date()),
      ),
    })),
    ...Object.entries(DEMO_METRIC_PROFILES).map(([address, profile]) => ({
      address,
      label: profile.label,
      stats: computeStats(profile.metrics),
    })),
  ].map((d) => {
    const charData = generateCharacterData(d.address, d.stats.stage);
    return {
      ...d,
      charData,
      svg: generateAvatarSvg(d.address, d.stats.stage),
    };
  });

  return (
    <main className="flex-1 flex flex-col items-center px-6 py-16 gap-12">
      <header className="text-center fade-in">
        <p className="text-accent text-[10px] sm:text-xs tracking-[0.3em] mb-4 font-arcade">
          ▚▚ WALLET AVATAR ▞▞
        </p>
        <h1 className="text-3xl sm:text-5xl font-arcade leading-tight">
          SOLAVATAR<span className="blink text-accent">_</span>
        </h1>
        <p className="mt-5 text-muted max-w-md mx-auto text-sm leading-6">
          Solanaアドレスを入れると、オンチェーン活動からピクセルアバターがうまれる。
          トランザクションを重ねるほど、きみのアバターは育つ。
        </p>
      </header>

      <AddressForm />

      <section className="w-full max-w-3xl">
        <h2 className="text-center text-muted text-xs tracking-[0.3em] mb-5">
          — こんなかんじでうまれる —
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {demos.map((d) => (
            <Link
              key={d.address}
              href={`/w/${d.address}`}
              className="pixel-glass-card pixel-glass-card--link p-4 flex flex-col items-center gap-3"
            >
              <div
                className="pet-screen w-24 h-24 p-2 flex items-center justify-center"
                dangerouslySetInnerHTML={{ __html: d.svg }}
              />
              <div className="text-center">
                <p className="text-xs text-accent">
                  Lv.{d.stats.level} {d.charData.element} {d.charData.className}
                </p>
                <p className="text-xs text-muted mt-1 leading-5">{d.label}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="text-muted text-xs mt-auto pt-8 flex flex-col items-center gap-2">
        <p>読み取り専用。署名やウォレット接続は不要です。</p>
      </footer>
    </main>
  );
}
