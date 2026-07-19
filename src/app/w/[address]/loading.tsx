import Link from 'next/link';

/** Skeleton loading UI shown while wallet data is being fetched. */
export default function Loading() {
  return (
    <main className="flex-1 w-full max-w-4xl mx-auto px-5 py-10 flex flex-col gap-8">
      {/* Header */}
      <header className="flex items-center justify-between">
        <Link href="/" className="text-xl tracking-widest hover:text-accent">
          SOLAVATAR<span className="blink text-accent">_</span>
        </Link>
      </header>

      {/* Character + stats skeleton */}
      <section className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8">
        {/* Character panel */}
        <div className="pixel-frame pixel-frame--accent p-5 flex flex-col items-center gap-4">
          <div className="pet-screen w-full aspect-square p-6 flex items-center justify-center">
            <div className="w-24 h-24 skeleton" style={{ borderRadius: 0 }} />
          </div>
          <div className="text-center w-full">
            <div className="skeleton skeleton-text mx-auto" style={{ width: '50%' }} />
            <div className="skeleton skeleton-text--sm mx-auto mt-2" style={{ width: '40%' }} />
          </div>
          <div className="w-full">
            <div className="flex justify-between mb-1">
              <div className="skeleton" style={{ width: 60, height: 10 }} />
              <div className="skeleton" style={{ width: 80, height: 10 }} />
            </div>
            <div className="stat-bar-track">
              <div className="skeleton" style={{ width: '0%', height: '100%' }} />
            </div>
          </div>
        </div>

        {/* Stats panel */}
        <div className="pixel-frame p-6">
          <div className="skeleton skeleton-text" style={{ width: 80 }} />
          <div className="flex flex-col gap-4 mt-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i}>
                <div className="flex justify-between mb-1">
                  <div className="skeleton" style={{ width: 80, height: 12 }} />
                  <div className="skeleton" style={{ width: 30, height: 12 }} />
                </div>
                <div className="stat-bar-track">
                  <div className="skeleton" style={{ width: `${20 + i * 12}%`, height: '100%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Activity skeleton */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="pixel-frame p-6">
          <div className="skeleton skeleton-text" style={{ width: 140 }} />
          <div className="flex items-end gap-1 mt-4" style={{ height: 96 }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="skeleton flex-1"
                style={{
                  height: `${15 + Math.sin(i * 0.8) * 30 + 30}%`,
                  borderRadius: 2,
                }}
              />
            ))}
          </div>
        </div>

        <div className="pixel-frame p-6">
          <div className="skeleton skeleton-text" style={{ width: 120 }} />
          <div className="flex flex-col gap-3 mt-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <div className="flex justify-between mb-1">
                  <div className="skeleton" style={{ width: 70, height: 10 }} />
                  <div className="skeleton" style={{ width: 30, height: 10 }} />
                </div>
                <div className="stat-bar-track" style={{ height: 10 }}>
                  <div className="skeleton" style={{ width: `${80 - i * 18}%`, height: '100%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Token list skeleton */}
      <section className="pixel-frame p-6">
        <div className="flex items-baseline justify-between mb-4">
          <div className="skeleton" style={{ width: 140, height: 14 }} />
          <div className="skeleton" style={{ width: 80, height: 14 }} />
        </div>
        <div className="skeleton skeleton-text--sm mb-3" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 py-3 border-b-2 border-line/50">
            <div className="skeleton w-9 h-9 shrink-0" style={{ borderRadius: 0 }} />
            <div className="flex-1">
              <div className="skeleton skeleton-text" style={{ width: '40%' }} />
              <div className="skeleton skeleton-text--sm" />
            </div>
            <div className="text-right">
              <div className="skeleton" style={{ width: 60, height: 14 }} />
              <div className="skeleton mt-1" style={{ width: 40, height: 10 }} />
            </div>
          </div>
        ))}
      </section>

      {/* Loading indicator */}
      <div className="text-center py-4">
        <p className="text-muted text-sm">
          データを読み込んでいます
          <span className="loading-dot inline-block ml-1">.</span>
          <span className="loading-dot inline-block">.</span>
          <span className="loading-dot inline-block">.</span>
        </p>
      </div>
    </main>
  );
}
