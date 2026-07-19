import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SolPet — ウォレットで育つピクセルモンスター',
  description:
    'Solanaアドレスを入れると、オンチェーン活動からピクセルキャラクターが生まれて育ちます。あなたのウォレットは今どんな姿？',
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
          href="https://fonts.googleapis.com/css2?family=DotGothic16&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
