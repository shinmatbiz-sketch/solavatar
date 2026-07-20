import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { BottomNav } from '@/components/BottomNav';
import { WalletProvider } from '@/components/wallet/WalletProvider';

export const metadata: Metadata = {
  title: 'Solavatar — ウォレットで育つピクセルアバター',
  description:
    'Solanaアドレスを入れると、オンチェーン活動からピクセルアバターが生まれて育ちます。あなたのウォレットは今どんな姿？',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DotGothic16&family=Press+Start+2P&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <WalletProvider>
          <Navbar />
          <div className="flex-1 flex flex-col pb-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))] md:pb-0">
            {children}
          </div>
          <BottomNav />
        </WalletProvider>
      </body>
    </html>
  );
}
