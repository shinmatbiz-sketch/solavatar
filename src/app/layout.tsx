import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { BottomNav } from '@/components/BottomNav';
import { WalletProvider } from '@/components/wallet/WalletProvider';
import { LanguageProvider } from '@/components/i18n/LanguageProvider';
import { RetroThemeProvider } from '@/components/theme/RetroThemeProvider';
import { getServerLocale } from '@/lib/i18n/server';
import { getMessages } from '@/lib/i18n/messages';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = getMessages(locale).meta;
  return {
    title: t.siteTitle,
    description: t.siteDescription,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getServerLocale();

  return (
    <html lang={locale} className="h-full">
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
        <LanguageProvider initialLocale={locale}>
          <RetroThemeProvider>
            <WalletProvider>
              <Navbar />
              <div className="flex-1 flex flex-col pb-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))] md:pb-0">
                {children}
              </div>
              <BottomNav />
            </WalletProvider>
          </RetroThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
