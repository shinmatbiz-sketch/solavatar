import { getServerLocale } from '@/lib/i18n/server';

/** Skeleton loading UI shown while wallet data is being fetched. */
export default async function Loading() {
  const locale = await getServerLocale();
  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-5 py-8 flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
        {/* Left rail: character + mint skeleton */}
        <div className="flex flex-col gap-6 w-full">
          <div className="pixel-glass-card p-5 flex flex-col items-center gap-4">
            <div className="pet-screen w-56 h-56 sm:w-64 sm:h-64 p-6 flex items-center justify-center border-4 border-line">
              <div className="w-24 h-24 skeleton" style={{ borderRadius: 0 }} />
            </div>
            <div className="w-full flex gap-3">
              <div className="skeleton flex-1" style={{ height: 40 }} />
              <div className="skeleton flex-1" style={{ height: 40 }} />
            </div>
          </div>

          <div className="pixel-glass-card p-5">
            <div className="skeleton skeleton-text--sm" />
            <div className="skeleton skeleton-text mt-3" style={{ width: '70%' }} />
          </div>
        </div>

        {/* Right rail: chronicle + activity skeleton */}
        <div className="flex flex-col gap-6 w-full">
          <div className="pixel-glass-card p-6">
            <div className="skeleton skeleton-text" style={{ width: 120 }} />
            <div className="skeleton skeleton-text mt-2" style={{ width: 200, height: 22 }} />
            <div className="flex flex-col gap-4 mt-6">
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="pixel-glass-card p-6">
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

            <div className="pixel-glass-card p-6">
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

            <div className="col-span-1 md:col-span-2 pixel-glass-card p-6">
              <div className="flex items-baseline justify-between mb-4">
                <div className="skeleton" style={{ width: 140, height: 14 }} />
                <div className="skeleton" style={{ width: 80, height: 14 }} />
              </div>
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
            </div>
          </div>
        </div>
      </div>

      {/* Loading indicator */}
      <div className="text-center py-4">
        <p className="text-muted text-sm">
          {locale === 'en' ? 'Loading avatar data' : 'データを読み込んでいます'}
          <span className="loading-dot inline-block ml-1">.</span>
          <span className="loading-dot inline-block">.</span>
          <span className="loading-dot inline-block">.</span>
        </p>
      </div>
    </main>
  );
}
