import { AvatarGenerator } from '@/components/AvatarGenerator';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Solavatar アバタージェネレーター — via Solana adress',
  description:
    'Solanaアドレスから決定論的にMinecraft互換スキンと128x128ピクセルアバター画像を生成するツールです。同じアドレスなら常に同じアバターが生まれます。',
};

export default function AvatarPage() {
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
        スキン画像 (64x64) は、Minecraftのスキンインポート画面に適用可能かも？
        アバター画像 (128x128) は、ご自由に～。
      </footer>
    </main>
  );
}
