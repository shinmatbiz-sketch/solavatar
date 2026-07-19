import type { Metadata } from 'next';
import Link from 'next/link';
import { AvatarDisplay } from '@/components/AvatarDisplay';
import { generateCharacterData } from '@/lib/skinGenerator';
import { MonthlyChart } from '@/components/MonthlyChart';
import { RadarChart } from '@/components/RadarChart';
import { ShareActions } from '@/components/ShareActions';
import {
  STAGE_LABELS,
  STAGE_THRESHOLDS,
  STAT_AXES,
  TYPE_LABELS,
  shortAddress,
} from '@/lib/labels';
import { buildMonthlySeries } from '@/lib/metrics';
import { getTokenPortfolio, type TokenPortfolio } from '@/lib/portfolio';
import { getWalletReport, ReportError } from '@/lib/report';
import { TokenList } from '@/components/TokenList';

interface Props {
  params: Promise<{ address: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { address } = await params;
  const decoded = decodeURIComponent(address);
  return {
    title: `SolPet — ${shortAddress(decoded)} のモンスター`,
    description: `${shortAddress(decoded)} のオンチェーン活動から生まれたピクセルモンスター`,
  };
}

function ErrorPanel({ message }: { message: string }) {
  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-6 px-6">
      <div className="pixel-frame p-8 max-w-md text-center">
        <p className="text-danger text-lg mb-3">▲ エラー</p>
        <p className="text-sm text-muted leading-6">{message}</p>
      </div>
      <Link href="/" className="pixel-btn pixel-btn--ghost px-5 py-2 text-xs">
        ◀ もどる
      </Link>
    </main>
  );
}

export default async function WalletPage({ params }: Props) {
  const { address } = await params;
  const decoded = decodeURIComponent(address);

  let report;
  let portfolio: TokenPortfolio;
  try {
    [report, portfolio] = await Promise.all([
      getWalletReport(decoded),
      getTokenPortfolio(decoded),
    ]);
  } catch (e) {
    return (
      <ErrorPanel
        message={e instanceof ReportError ? e.message : '不明なエラーが発生しました'}
      />
    );
  }

  const { metrics, stats, characterSvg, demoLabel } = report;
  const charData = generateCharacterData(decoded);
  const monthlySeries = buildMonthlySeries(metrics.monthly, new Date(), 12);
  const nextThreshold = STAGE_THRESHOLDS.at(stats.stage) ?? null;
  const topTypes = Object.entries(metrics.byType)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);
  const maxTypeCount = Math.max(1, ...topTypes.map(([, c]) => c));

  return (
    <main className="flex-1 w-full max-w-4xl mx-auto px-5 py-10 flex flex-col gap-8">
      <header className="flex items-center justify-between">
        <Link href="/" className="text-xl tracking-widest hover:text-accent">
          SOLPET<span className="blink text-accent">_</span>
        </Link>
        {demoLabel && (
          <span className="text-xs text-amber border-2 border-amber px-2 py-1">
            デモ: {demoLabel}
          </span>
        )}
      </header>

      {/* Character + stats */}
      <section className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8 fade-in">
        <AvatarDisplay
          address={decoded}
          name={charData.name}
          element={charData.element}
          className={charData.className}
          colors={charData.colors}
          skinPixels={charData.skinPixels}
          stage={stats.stage}
          rarity={stats.rarity}
          primaryStat={stats.primaryStat}
        />

        <div
          className="pixel-frame p-6 flex flex-col justify-between gap-6 relative overflow-hidden"
          style={{
            borderColor: charData.colors.secondary,
            boxShadow: `0 0 20px ${charData.colors.secondary}1a`,
          }}
        >
          {/* Backglow */}
          <div
            className="absolute -right-24 -bottom-24 w-64 h-64 rounded-full filter blur-[80px] pointer-events-none opacity-20"
            style={{ background: charData.colors.accent }}
          />

          <div>
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line pb-4 mb-4">
              <div>
                <span className="text-[10px] text-muted block uppercase tracking-widest">
                  CHRONICLE CARD — Lv.{stats.level}
                </span>
                <h2
                  className="text-2xl font-bold tracking-wider font-pixel"
                  style={{ color: charData.colors.secondary }}
                >
                  {charData.name}
                </h2>
              </div>
              <div className="flex gap-2">
                <span
                  className="rarity-badge font-bold px-2 py-0.5 text-xs rounded border"
                  style={{
                    borderColor: charData.colors.accent,
                    color: charData.colors.accent,
                    backgroundColor: `${charData.colors.accent}12`,
                  }}
                >
                  {charData.element}
                </span>
                <span className={`rarity-badge rarity-badge--${stats.rarity}`}>
                  {stats.rarityLabel}
                </span>
              </div>
            </div>

            {/* Stats Grid with Radar Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-6 items-center">
              <div className="flex flex-col gap-4">
                {/* HP (Vitality) */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>HP <span className="text-muted ml-2">たいりょく (vitality)</span></span>
                    <span style={{ color: charData.colors.secondary }}>{stats.vitality}</span>
                  </div>
                  <div className="stat-bar-track">
                    <div
                      className="stat-bar-fill"
                      style={{
                        width: `${Math.min(100, stats.vitality)}%`,
                        background: `repeating-linear-gradient(90deg, ${charData.colors.secondary} 0px, ${charData.colors.secondary} 6px, ${charData.colors.primary} 6px, ${charData.colors.primary} 8px)`,
                      }}
                    />
                  </div>
                </div>

                {/* ATK (Strength) */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>ATK <span className="text-muted ml-2">きんりょく (strength)</span></span>
                    <span style={{ color: charData.colors.accent }}>{stats.strength}</span>
                  </div>
                  <div className="stat-bar-track">
                    <div
                      className="stat-bar-fill"
                      style={{
                        width: `${Math.min(100, stats.strength)}%`,
                        background: `repeating-linear-gradient(90deg, ${charData.colors.accent} 0px, ${charData.colors.accent} 6px, ${charData.colors.primary} 6px, ${charData.colors.primary} 8px)`,
                      }}
                    />
                  </div>
                </div>

                {/* DEF (Wisdom) */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>DEF <span className="text-muted ml-2">かしこさ (wisdom)</span></span>
                    <span className="text-ink">{stats.wisdom}</span>
                  </div>
                  <div className="stat-bar-track">
                    <div
                      className="stat-bar-fill"
                      style={{
                        width: `${Math.min(100, stats.wisdom)}%`,
                        background: `repeating-linear-gradient(90deg, #eef1ff 0px, #eef1ff 6px, ${charData.colors.primary} 6px, ${charData.colors.primary} 8px)`,
                      }}
                    />
                  </div>
                </div>

                {/* SPD (Curiosity) */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>SPD <span className="text-muted ml-2">こうきしん (curiosity)</span></span>
                    <span style={{ color: charData.colors.secondary }}>{stats.curiosity}</span>
                  </div>
                  <div className="stat-bar-track">
                    <div
                      className="stat-bar-fill"
                      style={{
                        width: `${Math.min(100, stats.curiosity)}%`,
                        background: `repeating-linear-gradient(90deg, ${charData.colors.secondary} 0px, ${charData.colors.secondary} 6px, ${charData.colors.primary} 6px, ${charData.colors.primary} 8px)`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Radar Chart */}
              <RadarChart stats={stats} />
            </div>

            {/* Special Skill */}
            <div className="mt-6 bg-bg/50 p-4 border border-line">
              <span className="text-[10px] text-muted block uppercase tracking-widest mb-1">
                SPECIAL SKILL
              </span>
              <p
                className="text-sm font-bold tracking-wider"
                style={{ color: charData.colors.accent }}
              >
                🔥 {charData.skill}
              </p>
            </div>

            {/* Story */}
            <div className="mt-4">
              <span className="text-[10px] text-muted block uppercase tracking-widest mb-2">
                BIOGRAPHY & DESTINY
              </span>
              <p className="text-xs text-muted leading-6 bg-bg/30 p-4 border border-line/50 rounded-none">
                {charData.story}
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-line/50 pt-4 flex justify-between items-center text-[10px] text-muted">
            <span>CLASS: {charData.className.toUpperCase()}</span>
            <span>SEED HASH: #{decoded.slice(0, 8)}...</span>
          </div>
        </div>
      </section>

      {/* Activity */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 fade-in fade-in-delay-2">
        <div className="pixel-frame p-6">
          <h2 className="text-sm text-muted tracking-[0.25em] mb-4">
            かつどうきろく（12ヶ月）
          </h2>
          <MonthlyChart series={monthlySeries} />
          <div className="flex justify-between text-xs text-muted mt-3">
            <span>
              そうトランザクション {metrics.txCount.toLocaleString('ja-JP')}
              {report.txCountIsLowerBound && '+'}
            </span>
            <span>かつどう日数 {metrics.activeDays}日</span>
          </div>
        </div>

        <div className="pixel-frame p-6">
          <h2 className="text-sm text-muted tracking-[0.25em] mb-4">
            とりひきの内やく
          </h2>
          <div className="flex flex-col gap-3">
            {topTypes.length === 0 && (
              <p className="text-muted text-xs">まだ活動がありません</p>
            )}
            {topTypes.map(([type, count]) => (
              <div key={type}>
                <div className="flex justify-between text-xs mb-1">
                  <span>{TYPE_LABELS[type] ?? type}</span>
                  <span className="text-muted">{count}件</span>
                </div>
                <div className="stat-bar-track" style={{ height: 10 }}>
                  <div
                    className="stat-bar-fill"
                    style={{ width: `${(count / maxTypeCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-muted mt-5">
            <span>ウォレット年齢 {metrics.walletAgeDays}日</span>
            <span>プログラム {metrics.uniquePrograms}種</span>
          </div>
        </div>
      </section>

      {/* Token holdings */}
      <div className="fade-in fade-in-delay-3">
        <TokenList portfolio={portfolio} />
      </div>

      <footer className="flex items-center justify-between">
        <ShareActions
          text={`ぼくのSolanaウォレットは Lv.${stats.level} [${stats.rarityLabel}] ${STAGE_LABELS[stats.stageName]} だった！ #SolPet`}
        />
        <Link href="/" className="text-xs text-muted hover:text-ink">
          ◀ べつのアドレスをみる
        </Link>
      </footer>
    </main>
  );
}
