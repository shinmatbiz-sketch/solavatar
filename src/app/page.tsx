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
import { getServerLocale } from '@/lib/i18n/server';
import { getMessages } from '@/lib/i18n/messages';
import { getLocalizedElement } from '@/lib/skin/data';

export default async function Home() {
  const locale = await getServerLocale();
  const msg = getMessages(locale);
  const isDev = process.env.NODE_ENV === 'development';

  const demos = isDev
    ? [
        ...Object.entries(DEMO_PROFILES).map(([address, profile]) => ({
          address,
          label:
            msg.home.demos.find((d) => d.addr === address)?.title ??
            profile.label,
          stats: computeStats(
            aggregateMetrics(makeDemoHistory(address), new Date()),
          ),
        })),
        ...Object.entries(DEMO_METRIC_PROFILES).map(([address, profile]) => ({
          address,
          label:
            msg.home.demos.find((d) => d.addr === address)?.title ??
            profile.label,
          stats: computeStats(profile.metrics),
        })),
      ].map((d) => {
        const charData = generateCharacterData(d.address, d.stats.stage);
        return {
          ...d,
          charData,
          svg: generateAvatarSvg(d.address, d.stats.stage),
        };
      })
    : [];

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 gap-12">
      <header className="text-center fade-in">
        <p className="text-accent text-[10px] sm:text-xs tracking-[0.3em] mb-4 font-arcade">
          ▚▚ {msg.home.kicker} ▞▞
        </p>
        <h1 className="text-3xl sm:text-5xl font-arcade leading-tight">
          SOLAVATAR<span className="blink text-accent">_</span>
        </h1>
        <p className="mt-5 text-muted max-w-md mx-auto text-sm leading-6">
          {msg.home.description}
        </p>
      </header>

      <AddressForm />

      {isDev && demos.length > 0 && (
        <section className="w-full max-w-3xl fade-in">
          <h2 className="text-center text-muted text-xs tracking-[0.3em] mb-5">
            — {msg.home.demoHeading} (LOCAL ONLY) —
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
                    Lv.{d.stats.level} {getLocalizedElement(d.charData.element, locale)} {d.charData.className}
                  </p>
                  <p className="text-xs text-muted mt-1 leading-5">{d.label}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
