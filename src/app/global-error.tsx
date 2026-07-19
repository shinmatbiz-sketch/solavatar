'use client';

import { useEffect } from 'react';

/**
 * Global error boundary — catches errors in the root layout.
 * Must include <html>/<body> since it replaces the root layout.
 */
export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error('[Solavatar] Global error:', error);
  }, [error]);

  return (
    <html lang="ja">
      <head>
        <title>Solavatar — エラーが発生しました</title>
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
        <style>{`
          body {
            background: #0b0e1d;
            color: #eef1ff;
            font-family: "DotGothic16", monospace;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
          }
          .panel {
            background: #141830;
            border: 3px solid #2b3157;
            box-shadow: 0 0 0 3px #0b0e1d, 0 0 0 5px #2b3157;
            padding: 2rem;
            text-align: center;
            max-width: 24rem;
          }
          .btn {
            font-family: inherit;
            background: #62e6a8;
            color: #06281a;
            border: 3px solid #0a3a26;
            padding: 0.5rem 1.5rem;
            cursor: pointer;
            font-size: 0.875rem;
            margin-top: 1rem;
          }
          .btn:hover { filter: brightness(1.08); }
          .danger { color: #ff7d92; }
          .muted { color: #98a1cb; }
        `}</style>
      </head>
      <body>
        <div className="panel">
          <p className="danger" style={{ fontSize: '2rem' }}>▲ FATAL ERROR</p>
          <p className="muted" style={{ fontSize: '0.875rem', marginTop: '0.75rem', lineHeight: 1.6 }}>
            予期しないエラーが発生しました。
            <br />
            ページを再読み込みしてください。
          </p>
          <button className="btn" onClick={() => unstable_retry()}>
            ▶ リトライ
          </button>
        </div>
      </body>
    </html>
  );
}
