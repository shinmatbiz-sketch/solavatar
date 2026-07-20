import { AddressForm } from '@/components/AddressForm';

export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 gap-12">
      <header className="text-center fade-in">
        <p className="text-accent text-[10px] sm:text-xs tracking-[0.3em] mb-4 font-arcade">
          ▚▚ WALLET AVATAR ▞▞
        </p>
        <h1 className="text-3xl sm:text-5xl font-arcade leading-tight">
          SOLAVATAR<span className="blink text-accent">_</span>
        </h1>
        <p className="mt-5 text-muted max-w-md mx-auto text-sm leading-6">
          Solanaアドレスを入れると、オンチェーン活動からピクセルアバターがうまれる。
          トランザクションを重ねるほど、きみのアバターは育つ。
        </p>
      </header>

      <AddressForm />
    </main>
  );
}
