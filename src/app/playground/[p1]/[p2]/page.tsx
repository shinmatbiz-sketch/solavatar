import type { Metadata } from 'next';
import { getBattlePayload } from '@/lib/battleServer';
import { ArenaBattleClient } from '@/components/arena/ArenaBattleClient';
import { ArenaErrorScreen } from '@/components/arena/ArenaErrorScreen';
import { ReportError } from '@/lib/report';
import { shortAddress } from '@/lib/labels';

interface Props {
  params: Promise<{ p1: string; p2: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { p1, p2 } = await params;
  let decodedP1 = p1;
  let decodedP2 = p2;
  try {
    decodedP1 = decodeURIComponent(p1);
    decodedP2 = decodeURIComponent(p2);
  } catch {
    // fallback
  }

  return {
    title: `Solavatar VS — ${shortAddress(decodedP1)} vs ${shortAddress(decodedP2)}`,
    description: `${shortAddress(decodedP1)} と ${shortAddress(decodedP2)} の3Dアリーナ決定論的オートバトル`,
  };
}

export default async function PlaygroundBattlePage({ params }: Props) {
  const { p1, p2 } = await params;
  let decodedP1 = '';
  let decodedP2 = '';

  try {
    decodedP1 = decodeURIComponent(p1);
    decodedP2 = decodeURIComponent(p2);
  } catch {
    return (
      <ArenaErrorScreen message="アドレスのデコードに失敗しました。正しいURLを指定してください。" />
    );
  }

  let payload;
  let errorMessage: string | null = null;

  try {
    payload = await getBattlePayload(decodedP1, decodedP2);
  } catch (err) {
    errorMessage =
      err instanceof ReportError
        ? err.message
        : err instanceof Error
        ? err.message
        : '対戦データの取得に失敗しました';
  }

  if (errorMessage || !payload) {
    return <ArenaErrorScreen message={errorMessage || '対戦データがありません'} />;
  }

  return (
    <main className="flex-1 w-full py-4 flex flex-col justify-center">
      <ArenaBattleClient payload={payload} />
    </main>
  );
}
