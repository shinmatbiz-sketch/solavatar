import { AddressForm } from '@/components/AddressForm';
import {
  HomeDemoAvatars,
  type HomeDemoAvatarItem,
} from '@/components/HomeDemoAvatars';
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

  const demos: HomeDemoAvatarItem[] = [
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
      address: d.address,
      label: d.label,
      level: d.stats.level,
      stage: d.stats.stage,
      rarity: d.stats.rarity,
      name: charData.name,
      element: charData.element,
      elementLabel: getLocalizedElement(charData.element, locale),
      className: charData.className,
      colors: charData.colors,
      skinPixels: charData.skinPixels,
      svg: generateAvatarSvg(d.address, d.stats.stage),
    };
  });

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

      {demos.length > 0 && (
        <HomeDemoAvatars
          heading={msg.home.demoHeading}
          demos={demos}
          locale={locale}
        />
      )}
    </main>
  );
}
