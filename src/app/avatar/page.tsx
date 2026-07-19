import Link from 'next/link';
import { AvatarGenerator } from '@/components/AvatarGenerator';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Solavatar アバタージェネレーター — Solanaスキン生成ツール',
  description:
    'Solanaアドレスから決定論的にMinecraft互換スキンと128x128ピクセルアバター画像を生成するツールです。同じアドレスなら常に同じアバターが生まれます。',
};

export default function AvatarPage() {
  return (
    <main className="flex-1 flex flex-col items-center px-6 py-12 gap-8">
      <header className="text-center w-full max-w-4xl flex flex-col items-center relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2">
          <Link
            href="/"
            className="pixel-btn pixel-btn--ghost px-4 py-2 text-xs tracking-wider inline-flex items-center gap-1 hover:brightness-110"
          >
            ← HOME
          </Link>
        </div>
        <p className="text-accent text-xs tracking-[0.4em] mb-2 pl-12 sm:pl-0">
          ▚▚ SKIN & AVATAR GENERATOR ▞▞
        </p>
        <h1 className="text-3xl sm:text-4xl tracking-widest pl-12 sm:pl-0">
          AVATAR_MAKER<span className="blink text-accent">_</span>
        </h1>
      </header>

      <AvatarGenerator />

      <footer className="text-muted text-xs mt-12 max-w-lg text-center leading-5">
        生成されたスキン画像 (64x64) は、そのままMinecraftのスキンインポート画面に適用可能です。
        アバター画像 (128x128) は、SNSのプロフィール等にご自由にお使いください。
      </footer>
    </main>
  );
}
