import Link from 'next/link';

interface Props {
  message: string;
  digest?: string;
  /** Only passed from the client error boundary; server callers omit it. */
  onRetry?: () => void;
}

/** Shared error screen for the wallet route (segment error boundary + in-page ReportError). */
export function ErrorScreen({ message, digest, onRetry }: Props) {
  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-16">
      <div className="pixel-frame p-8 max-w-md text-center flex flex-col items-center gap-4">
        <div className="text-5xl">
          <span className="glitch-text inline-block text-danger">▲</span>
        </div>
        <div>
          <p className="text-danger text-lg tracking-wider">ERROR</p>
          <p className="text-sm text-muted mt-2 leading-6">{message}</p>
        </div>
        {digest && <p className="text-xs text-muted/50 font-mono">ID: {digest}</p>}
        <div className="flex gap-3 mt-2">
          {onRetry && (
            <button type="button" onClick={() => onRetry()} className="pixel-btn px-5 py-2 text-xs">
              ▶ もういちど読み込む
            </button>
          )}
          <Link href="/" className="pixel-btn pixel-btn--ghost px-5 py-2 text-xs">
            ◀ もどる
          </Link>
        </div>
      </div>
    </main>
  );
}
