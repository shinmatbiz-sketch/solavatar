import Link from 'next/link';
import { generateCharacterSvg } from '@/lib/character';

export default function NotFound() {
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
          <p className="text-muted text-sm mt-2">ページが見つかりません</p>
        </div>

        {/* Message */}
        <p className="text-xs text-muted leading-6">
          お探しのウォレットモンスターは<br />
          まだ発見されていないようです…<br />
          アドレスを確認してもう一度お試しください。
        </p>
      </div>

      <Link href="/" className="pixel-btn px-6 py-3 text-sm">
        ◀ トップにもどる
      </Link>
    </main>
  );
}
