import type { Metadata } from 'next';
import Link from 'next/link';
import { AvatarDisplay } from '@/components/AvatarDisplay';
import { generateCharacterData } from '@/lib/skinGenerator';
import { MonthlyChart } from '@/components/MonthlyChart';
import { RadarChart } from '@/components/RadarChart';
import { ShareActions } from '@/components/ShareActions';
import { StatBar } from '@/components/StatBar';
import { ErrorScreen } from '@/components/ErrorScreen';
import {
  STAGE_LABELS,
  TYPE_LABELS,
  shortAddress,
} from '@/lib/labels';
import { buildMonthlySeries } from '@/lib/metrics';
import { getTokenPortfolio, type TokenPortfolio } from '@/lib/portfolio';
import { getWalletReport, ReportError } from '@/lib/report';
import { TokenList } from '@/components/TokenList';
import { MintButton } from '@/components/MintButton';

interface Props {
  params: Promise<{ address: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { address } = await params;
  const decoded = decodeURIComponent(address);
  return {
    title: `Solavatar — ${shortAddress(decoded)} のアバター`,
    description: `${shortAddress(decoded)} のオンチェーン活動から生まれたピクセルアバター`,
  };
}

const STAT_BARS = [
  { key: 'vitality',  en: 'HP',  ja: 'たいりょく (vitality)',  color: 'secondary' },
  { key: 'strength',  en: 'ATK', ja: 'きんりょく (strength)',  color: 'accent' },
  { key: 'charm',     en: 'CHA', ja: 'みりょく (charm)',       color: 'accent' },
  { key: 'wisdom',    en: 'DEF', ja: 'かしこさ (wisdom)',      color: 'ink' },
  { key: 'curiosity', en: 'SPD', ja: 'こうきしん (curiosity)', color: 'secondary' },
] as const;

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
    // Render (not throw) so the ReportError message survives: a production
    // build redacts Server Component exception messages before they reach
    // the client, but a normally-rendered ErrorScreen keeps the text intact.
    return (
      <ErrorScreen
        message={e instanceof ReportError ? e.message : '不明なエラーが発生しました'}
      />
    );
  }

  const { metrics, stats, demoLabel, network } = report;
  const charData = generateCharacterData(decoded, stats.stage);
  const monthlySeries = buildMonthlySeries(metrics.monthly, new Date(), 12);
  const topTypes = Object.entries(metrics.byType)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);
  const maxTypeCount = Math.max(1, ...topTypes.map(([, c]) => c));

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-5 py-8 flex flex-col gap-6">
      {(demoLabel || network === 'devnet') && (
        <header className="flex justify-end gap-2">
          {demoLabel && (
            <span className="text-xs text-amber border-2 border-amber px-2 py-1 font-pixel">
              デモ: {demoLabel}
            </span>
          )}
          {network === 'devnet' && (
            <span className="text-xs text-accent border-2 border-accent px-2 py-1 font-pixel">
              DEVNET データ表示中（Mainnet 履歴なし）
            </span>
          )}
        </header>
      )}

      {/* Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">

        {/* Left Column: Avatar & NFT Actions */}
        <aside className="flex flex-col gap-6 w-full lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)] fade-in">
          <AvatarDisplay
            name={charData.name}
            element={charData.element}
            colors={charData.colors}
            skinPixels={charData.skinPixels}
            stage={stats.stage}
            rarity={stats.rarity}
            primaryStat={stats.primaryStat}
            skinRecipe={charData.skinRecipe}
          />
          <MintButton address={decoded} demoMode={demoLabel !== null} />
          <Link
            href={`/playground?p1=${encodeURIComponent(decoded)}`}
            className="pixel-btn py-3 px-4 text-center text-xs sm:text-sm tracking-wider font-arcade flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(98,230,168,0.25)]"
          >
            <span>⚔️</span> このアバターで対戦する
          </Link>
        </aside>

        {/* Right Column: Stats & Chronicles */}
        <div className="flex flex-col gap-6 w-full">

          {/* Chronicle Card */}
          <div
            className="pixel-glass-card p-6 flex flex-col justify-between gap-6 relative overflow-hidden fade-in fade-in-delay-1"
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
                  <span className="text-[10px] text-muted block uppercase tracking-widest font-arcade">
                    CHRONICLE CARD — Lv.{stats.level}
                  </span>
                  <h2
                    className="text-2xl tracking-[0.15em] font-pixel"
                    style={{ color: charData.colors.secondary }}
                  >
                    {charData.name}
                  </h2>
                </div>
                <div className="flex gap-2">
                  <span
                    className="rarity-badge px-2 py-0.5 text-xs rounded border"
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

              {/* Zero-tx notice when neither mainnet nor devnet has history */}
              {metrics.txCount === 0 && (
                <p className="mb-4 px-3 py-2 text-xs text-amber bg-bg/60 border border-amber/50">
                  Mainnet / Devnet ともにオンチェーン履歴が 0 件のため Lv.0 になっています。
                </p>
              )}

              {/* Stats Grid with Radar Chart */}
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-6 items-center">
                <div className="flex flex-col gap-4">
                  {STAT_BARS.map((bar) => {
                    const val = stats[bar.key];
                    const stars = Math.floor(val / 100);
                    const barColor = bar.color === 'ink'
                      ? '#eef1ff'
                      : bar.color === 'accent'
                      ? charData.colors.accent
                      : charData.colors.secondary;

                    const textEl = bar.color === 'ink'
                      ? <span className="text-ink">{val}</span>
                      : <span style={{ color: bar.color === 'accent' ? charData.colors.accent : charData.colors.secondary }}>{val}</span>;

                    return (
                      <StatBar
                        key={bar.key}
                        label={<><span className="font-arcade text-[11px]">{bar.en}</span> <span className="text-muted ml-2">{bar.ja}</span></>}
                        value={
                          <span className="flex items-center gap-1.5">
                            {stars > 0 && (
                              <span
                                className="text-[10px] tracking-tight"
                                style={{ color: charData.colors.accent }}
                                title={`${stars}★ (100ポイント毎)`}
                              >
                                {'★'.repeat(stars)}
                              </span>
                            )}
                            {textEl}
                          </span>
                        }
                        barColor={barColor}
                        baseColor={charData.colors.primary}
                        widthPct={Math.min(100, val)}
                      />
                    );
                  })}
                </div>

                {/* Radar Chart */}
                <RadarChart stats={stats} />
              </div>

              {/* Special Skill */}
              <div className="mt-6 bg-bg/50 p-4 border border-line">
                <span className="text-[10px] text-muted block uppercase tracking-widest mb-1 font-arcade">
                  SPECIAL SKILL
                </span>
                <p
                  className="text-sm tracking-[0.2em]"
                  style={{ color: charData.colors.accent }}
                >
                  🔥 {charData.skill}
                </p>
              </div>

              {/* Story */}
              <div className="mt-4">
                <span className="text-[10px] text-muted block uppercase tracking-widest mb-2 font-arcade">
                  BIOGRAPHY & DESTINY
                </span>
                <p className="text-xs text-muted leading-6 bg-bg/30 p-4 border border-line/50 rounded-none">
                  {charData.story}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-line/50 pt-4 flex justify-between items-center text-[9px] text-muted font-arcade">
              <span>CLASS: {charData.className.toUpperCase()}</span>
              <span>SEED HASH: #{decoded.slice(0, 8)}...</span>
            </div>
          </div>

          {/* Activity and Tokens Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            <div className="pixel-glass-card p-6 flex flex-col justify-between fade-in fade-in-delay-2">
              <div>
                <h2 className="text-sm text-muted tracking-[0.25em] mb-4">
                  かつどうきろく（12ヶ月）
                </h2>
                <MonthlyChart series={monthlySeries} />
              </div>
              <div className="flex justify-between text-xs text-muted mt-3">
                <span>
                  そうトランザクション {metrics.txCount.toLocaleString('ja-JP')}
                  {report.txCountIsLowerBound && '+'}
                </span>
                <span>かつどう日数 {metrics.activeDays}日</span>
              </div>
            </div>

            <div className="pixel-glass-card p-6 fade-in fade-in-delay-2">
              <h2 className="text-sm text-muted tracking-[0.25em] mb-4">
                かつどうのなかみ
              </h2>
              <div className="flex flex-col gap-3">
                {topTypes.length === 0 && (
                  <p className="text-muted text-xs">まだかつどうがありません</p>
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
                <span>ウォレットねんれい {metrics.walletAgeDays}日</span>
                <span>プログラム {metrics.uniquePrograms}種</span>
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 fade-in fade-in-delay-3">
              <TokenList portfolio={portfolio} />
            </div>
          </div>

        </div>

      </div>

      <footer className="flex items-center justify-between mt-4">
        <ShareActions
          text={`ぼくのSolanaウォレットは Lv.${stats.level} [${stats.rarityLabel}] ${STAGE_LABELS[stats.stageName]} だった！ #Solavatar`}
        />
        <Link href="/" className="text-xs text-muted hover:text-ink">
          ◀ べつのアドレスをみる
        </Link>
      </footer>
    </main>
  );
}
