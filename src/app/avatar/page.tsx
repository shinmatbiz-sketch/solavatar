import { AvatarGenerator } from '@/components/AvatarGenerator';
import type { Metadata } from 'next';
import { getServerLocale } from '@/lib/i18n/server';
import { getMessages } from '@/lib/i18n/messages';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = getMessages(locale).meta;
  return {
    title: t.avatarTitle,
    description: t.avatarDescription,
  };
}

export default async function AvatarPage() {
  const locale = await getServerLocale();
  const t = getMessages(locale).avatarDisplay;

  return (
    <main className="flex-1 flex flex-col items-center px-6 py-12 gap-8">
      <header className="text-center w-full max-w-4xl flex flex-col items-center fade-in">
        <p className="text-accent text-[10px] tracking-[0.3em] mb-3 font-arcade">
          ▚▚ SKIN & AVATAR GENERATOR ▞▞
        </p>
        <h1 className="text-2xl sm:text-3xl font-arcade">
          AVATAR_MAKER<span className="blink text-accent">_</span>
        </h1>
      </header>

      <AvatarGenerator />

      <footer className="text-muted text-xs mt-12 max-w-lg text-center leading-5">
        {t.makerFooter}
      </footer>
    </main>
  );
}
