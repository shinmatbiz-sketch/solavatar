export default function BattleLoading() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-16">
      <div className="pixel-frame p-8 max-w-md w-full text-center flex flex-col items-center gap-4 bg-surface">
        <div className="text-2xl sm:text-3xl font-arcade text-accent animate-pulse">
          ⚔️ VS ARENA
        </div>
        <p className="text-xs font-arcade text-muted tracking-widest">
          LOADING FIGHTERS...
        </p>
        <div className="w-full flex flex-col gap-3 mt-4">
          <div className="skeleton skeleton-text" />
          <div className="skeleton h-28 w-full" />
          <div className="skeleton skeleton-text" />
        </div>
      </div>
    </main>
  );
}
