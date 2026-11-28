import type { Metadata } from 'next';
import { ArenaSelectClient, type DemoProfileSummary } from '@/components/arena/ArenaSelectClient';
import { getWalletReport } from '@/lib/report';
import { generateCharacterData } from '@/lib/skinGenerator';

interface Props {
  searchParams: Promise<{ p1?: string; p2?: string }>;
}

export const metadata: Metadata = {
  title: 'Solavatar プレイグラウンド — 3D VS アリーナ',
  description: 'Solanaウォレットのアバター同士を戦わせる決定論的3Dオートバトルアリーナ',
};

const DEMO_TARGETS = [
  { id: 'demo:newbie', name: 'Newbie', label: 'はじめたばかり' },
  { id: 'demo:degen', name: 'Degen', label: 'DeFiデゲン' },
  { id: 'demo:og', name: 'OG', label: '古参ホルダー' },
  { id: 'demo:ancient', name: 'Ancient', label: '超クジラ' },
];

export default async function PlaygroundPage({ searchParams }: Props) {
  const params = await searchParams;

  const demoSummaries: Record<string, DemoProfileSummary> = {};
  await Promise.all(
    DEMO_TARGETS.map(async (target) => {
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
