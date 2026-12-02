import type { Metadata } from 'next';
import { getBattlePayload } from '@/lib/battleServer';
import { ArenaBattleClient } from '@/components/arena/ArenaBattleClient';
import { ArenaErrorScreen } from '@/components/arena/ArenaErrorScreen';
import { ReportError } from '@/lib/report';
import { shortAddress } from '@/lib/labels';
import { getServerLocale } from '@/lib/i18n/server';
import { getMessages, localizeReportError } from '@/lib/i18n/messages';

interface Props {
  params: Promise<{ p1: string; p2: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ p1, p2 }, locale] = await Promise.all([params, getServerLocale()]);
  const t = getMessages(locale).meta;
  let decodedP1 = p1;
  let decodedP2 = p2;
  try {
    decodedP1 = decodeURIComponent(p1);
    decodedP2 = decodeURIComponent(p2);
  } catch {
    // fallback
  }

  const s1 = shortAddress(decodedP1);
  const s2 = shortAddress(decodedP2);

  return {
    title: t.battleTitle(s1, s2),
    description: t.battleDescription(s1, s2),
  };
}

export default async function PlaygroundBattlePage({ params }: Props) {
  const [{ p1, p2 }, locale] = await Promise.all([params, getServerLocale()]);
  const t = getMessages(locale).arena;
  let decodedP1 = '';
  let decodedP2 = '';

  try {
    decodedP1 = decodeURIComponent(p1);
    decodedP2 = decodeURIComponent(p2);
  } catch {
    return <ArenaErrorScreen message={t.decodeError} />;
  }

  let payload;
  let errorMessage: string | null = null;

  try {
    payload = await getBattlePayload(decodedP1, decodedP2);
  } catch (err) {
    const rawMsg =
      err instanceof ReportError
        ? err.message
        : err instanceof Error
        ? err.message
        : t.fetchErrorFallback;
    errorMessage = localizeReportError(rawMsg, locale);
  }

  if (errorMessage || !payload) {
    return <ArenaErrorScreen message={errorMessage || t.missingPayload} />;
  }

  return (
    <main className="flex-1 w-full py-4 flex flex-col justify-center">
      <ArenaBattleClient payload={payload} />
    </main>
  );
}
