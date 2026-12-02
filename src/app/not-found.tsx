import Link from 'next/link';
import { generateCharacterSvg } from '@/lib/character';
import { getServerLocale } from '@/lib/i18n/server';
import { getMessages } from '@/lib/i18n/messages';

export default async function NotFound() {
  const locale = await getServerLocale();
  const t = getMessages(locale).notFound;
  // Use a fixed seed for the 404 character — always the same sad egg
  const sadEggSvg = generateCharacterSvg('404-not-found-page', 0);

  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-8 px-6 py-16">
      <div className="pixel-frame pixel-frame--accent p-8 max-w-md text-center flex flex-col items-center gap-5">
        {/* Sad character */}
        <div className="pet-screen w-32 h-32 p-4 flex items-center justify-center pet-idle">
          <div dangerouslySetInnerHTML={{ __html: sadEggSvg }} />
        </div>

        {/* 404 Header */}
        <div>
          <p className="text-6xl tracking-widest text-accent glitch-text">404</p>
          <p className="text-muted text-sm mt-2">{t.title}</p>
        </div>

        {/* Message */}
        <p className="text-xs text-muted leading-6">
          {t.description}
        </p>
      </div>

      <Link href="/" className="pixel-btn px-6 py-3 text-sm">
        {t.backHome}
      </Link>
    </main>
  );
}
