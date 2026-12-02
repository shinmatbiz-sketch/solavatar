import type { Metadata } from 'next';
import { ArenaSelectClient, type DemoProfileSummary } from '@/components/arena/ArenaSelectClient';
import { getWalletReport } from '@/lib/report';
import { generateCharacterData } from '@/lib/skinGenerator';
import { getServerLocale } from '@/lib/i18n/server';
import { getMessages } from '@/lib/i18n/messages';

interface Props {
  searchParams: Promise<{ p1?: string; p2?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = getMessages(locale).meta;
  return {
    title: t.playgroundTitle,
    description: t.playgroundDescription,
  };
}

export default async function PlaygroundPage({ searchParams }: Props) {
  const [params, locale] = await Promise.all([searchParams, getServerLocale()]);
  const demoTargets = getMessages(locale).arena.demoChars;

  const demoSummaries: Record<string, DemoProfileSummary> = {};
  await Promise.all(
    demoTargets.map(async (target) => {
      try {
        const report = await getWalletReport(target.id);
        const charData = generateCharacterData(target.id, report.stats.stage);
        demoSummaries[target.id] = {
          id: target.id,
          name: charData.name,
          label: target.label,
          className: charData.className,
          element: charData.element,
          level: report.stats.level,
          total: report.stats.total,
          stage: report.stats.stage,
          skill: charData.skill,
          skinPixels: charData.skinPixels,
        };
      } catch {
        // Fallback handled in client
      }
    }),
  );

  return (
    <main className="flex-1 w-full flex flex-col justify-center">
      <ArenaSelectClient
        initialP1={params.p1 || 'demo:degen'}
        initialP2={params.p2 || 'demo:og'}
        demoProfiles={demoSummaries}
      />
    </main>
  );
}
