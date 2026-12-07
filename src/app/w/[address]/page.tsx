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
  getRarityLabel,
  getStageLabel,
  getTypeLabel,
  shortAddress,
} from '@/lib/labels';
import { buildMonthlySeries } from '@/lib/metrics';
import { getTokenPortfolio, type TokenPortfolio } from '@/lib/portfolio';
import { getMarketPulseSafe } from '@/lib/coingecko';
import {
  deriveMarketCondition,
  getMarketConditionCopy,
} from '@/lib/marketBuff';
import { getWalletReport, ReportError } from '@/lib/report';
import { BitBadge, BitCard } from '@/components/ui/8bit';
import { TokenList } from '@/components/TokenList';
import { WeeklyWalletDigestCard } from '@/components/WeeklyWalletDigestCard';
import { MintButton } from '@/components/MintButton';
import { CoinGeckoAttribution } from '@/components/CoinGeckoAttribution';
import { getServerLocale } from '@/lib/i18n/server';
import {
  getLocalizedDemoLabel,
  getMessages,
  localizeReportError,
} from '@/lib/i18n/messages';
import {
  getLocalizedElement,
  getLocalizedSkill,
  getLocalizedStory,
} from '@/lib/skin/data';

interface Props {
  params: Promise<{ address: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ address }, locale] = await Promise.all([params, getServerLocale()]);
  const decoded = decodeURIComponent(address);
  const t = getMessages(locale).meta;
  const short = shortAddress(decoded);
  return {
    title: t.walletSimpleTitle(short),
    description: t.walletSimpleDescription(short),
  };
}

const STAT_BAR_COLORS = {
  vitality: 'secondary',
  strength: 'accent',
  charm: 'accent',
  wisdom: 'ink',
  curiosity: 'secondary',
} as const;

const ZERO_STAT_HINTS: Record<
  keyof typeof STAT_BAR_COLORS,
  { en: string; ja: string }
> = {
  vitality: {
    en: 'Tip: Stake SOL to raise HP',
    ja: 'ヒント: SOLをステーキングするとUP',
  },
  strength: {
    en: 'Tip: Swap on Solana DEXs to raise ATK',
    ja: 'ヒント: DEXでスワップするとUP',
  },
  charm: {
    en: 'Tip: Collect NFTs to raise CHA',
    ja: 'ヒント: NFTを集めるとUP',
  },
  wisdom: {
    en: 'Tip: Older wallet history raises DEF',
    ja: 'ヒント: ウォレット歴が長いとUP',
  },
  curiosity: {
    en: 'Tip: Try more Solana apps to raise SPD',
    ja: 'ヒント: いろんなアプリを使うとUP',
  },
};

export default async function WalletPage({ params }: Props) {
  const [{ address }, locale] = await Promise.all([params, getServerLocale()]);
  const decoded = decodeURIComponent(address);
  const msg = getMessages(locale);
  const t = msg.wallet;

  let report;
  let portfolio: TokenPortfolio;
  let marketPulse = null;
  try {
    [report, portfolio, marketPulse] = await Promise.all([
      getWalletReport(decoded),
      getTokenPortfolio(decoded, { enrichDemoLivePrices: true }),
      getMarketPulseSafe(),
    ]);
  } catch (e) {
    // Render (not throw) so the ReportError message survives: a production
    // build redacts Server Component exception messages before they reach
    // the client, but a normally-rendered ErrorScreen keeps the text intact.
    const rawMsg =
      e instanceof ReportError
        ? e.message
        : locale === 'en'
        ? 'An unknown error occurred'
        : '不明なエラーが発生しました';
    return <ErrorScreen message={localizeReportError(rawMsg, locale)} />;
  }

  const { metrics, stats, demoLabel, network } = report;
  const localizedDemoLabel = getLocalizedDemoLabel(decoded, demoLabel, locale);
  const charData = generateCharacterData(decoded, stats.stage);
  const localizedElement = getLocalizedElement(charData.element, locale);
  const localizedSkill = getLocalizedSkill(
    charData.className,
    charData.element,
    stats.stage,
    locale,
    charData.skill,
  );
  const localizedStory = getLocalizedStory(
    charData.className,
    charData.element,
    stats.stage,
    locale,
  );
  const localizedRarity = getRarityLabel(stats.rarityLabel, locale);
  const localizedStage = getStageLabel(stats.stageName, locale);
  const monthlySeries = buildMonthlySeries(metrics.monthly, new Date(), 12);
  const topTypes = Object.entries(metrics.byType)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);
  const maxTypeCount = Math.max(1, ...topTypes.map(([, c]) => c));
  const marketCondition = deriveMarketCondition(marketPulse);
  const marketCopy = getMarketConditionCopy(marketCondition, locale);

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-5 py-8 flex flex-col gap-6">
      {(localizedDemoLabel || network === 'devnet') && (
        <header className="flex justify-end gap-2">
          {localizedDemoLabel && (
            <span className="text-xs text-amber border-2 border-amber px-2 py-1 font-pixel">
              {t.demoTagPrefix} {localizedDemoLabel}
            </span>
          )}
          {network === 'devnet' && (
            <span className="text-xs text-accent border-2 border-accent px-2 py-1 font-pixel">
              {t.badgeDevnet}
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
            <span>{t.arenaCta}</span>
          </Link>
        </aside>

        {/* Right Column: Stats & Chronicles */}
        <div className="flex flex-col gap-6 w-full">

          {/* Realtime Market Condition Banner (CoinGecko / GeckoTerminal) */}
          <BitCard
            tone={
              marketCondition.mood === 'sunny'
                ? 'accent'
                : marketCondition.mood === 'stormy'
                  ? 'danger'
                  : 'default'
            }
            className="p-4 fade-in"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-arcade text-[10px] text-amber">
                    {marketCopy.icon} {marketCopy.title}
                  </span>
                  <BitBadge
                    tone={
                      marketCondition.mood === 'sunny'
                        ? 'success'
                        : marketCondition.mood === 'stormy'
                          ? 'danger'
                          : 'primary'
                    }
                  >
                    {marketCopy.sourceLabel}
                  </BitBadge>
                </div>
                <p className="mt-1.5 text-xs text-ink">
                  {locale === 'en' ? 'Arena Market Buff: ' : '現在の相場バフ: '}
                  <span className="text-accent font-bold">{marketCopy.effect}</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                {marketCondition.solPriceUsd > 0 && (
                  <div className="border-2 border-line-dim bg-bg px-3 py-1.5">
                    <span className="text-muted">SOL </span>
                    <span className="font-bold text-ink">
                      ${marketCondition.solPriceUsd.toFixed(2)}
                    </span>{' '}
                    <span
                      className={
                        marketCondition.solChange24hPct >= 0
                          ? 'text-accent'
                          : 'text-danger'
                      }
                    >
                      ({marketCondition.solChange24hPct >= 0 ? '+' : ''}
                      {marketCondition.solChange24hPct.toFixed(1)}% 24h)
                    </span>
                  </div>
                )}
                {marketCondition.trendingTopSymbol && (
                  <Link
                    href="/companion"
                    className="border-2 border-line-dim bg-bg px-3 py-1.5 text-amber hover:border-amber"
                  >
                    🔥 {marketCondition.trendingTopSymbol}
                    {marketCondition.trendingTopChange24hPct !== null && (
                      <span className="ml-1 text-accent">
                        {marketCondition.trendingTopChange24hPct >= 0 ? '+' : ''}
                        {marketCondition.trendingTopChange24hPct.toFixed(0)}%
                      </span>
                    )}
                  </Link>
                )}
              </div>
            </div>
            <CoinGeckoAttribution
              locale={locale}
              prefix={locale === 'en' ? 'Realtime market feed:' : 'リアルタイム相場データ:'}
              className="mt-2 border-t border-line-dim/40 pt-2"
              disclaimer={
                locale === 'en'
                  ? '— Arena buffs are computed by Solavatar (not official CoinGecko fields).'
                  : '— ※相場バフは Solavatar 独自のゲーム補正であり、CoinGecko 公式の評価値ではありません。'
              }
            />
          </BitCard>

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
                    {localizedElement}
                  </span>
                  <span className={`rarity-badge rarity-badge--${stats.rarity}`}>
                    {localizedRarity}
                  </span>
                </div>
              </div>

              {/* Zero-tx notice when neither mainnet nor devnet has history */}
              {metrics.txCount === 0 && (
                <p className="mb-4 px-3 py-2 text-xs text-amber bg-bg/60 border border-amber/50">
                  {t.zeroTxBanner}
                </p>
              )}

              {/* Stats Grid with Radar Chart */}
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-6 items-center">
                <div className="flex flex-col gap-4">
                  {t.statBars.map((bar) => {
                    const val = stats[bar.key];
                    const stars = Math.floor(val / 100);
                    const colorKey = STAT_BAR_COLORS[bar.key];
                    const barColor = colorKey === 'ink'
                      ? '#eef1ff'
                      : colorKey === 'accent'
                      ? charData.colors.accent
                      : charData.colors.secondary;

                    const textEl = colorKey === 'ink'
                      ? <span className="text-ink">{val}</span>
                      : <span style={{ color: colorKey === 'accent' ? charData.colors.accent : charData.colors.secondary }}>{val}</span>;
                    const zeroHint = val === 0 ? ZERO_STAT_HINTS[bar.key][locale] : null;

                    return (
                      <div key={bar.key}>
                        <StatBar
                          label={<><span className="font-arcade text-[11px]">{bar.code}</span> <span className="text-muted ml-2">{bar.label}</span></>}
                          value={
                            <span className="flex items-center gap-1.5">
                              {stars > 0 && (
                                <span
                                  className="text-[10px] tracking-tight"
                                  style={{ color: charData.colors.accent }}
                                  title={t.starsTitle(stars)}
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
                        {zeroHint && (
                          <p className="mt-1 text-[10px] text-muted">
                            💡 {zeroHint}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Radar Chart */}
                <RadarChart stats={stats} locale={locale} />
              </div>

              {/* Special Skill */}
              <div className="mt-6 bg-bg/50 p-4 border border-line">
                <span className="text-[10px] text-muted block uppercase tracking-widest mb-1 font-arcade">
                  {t.specialSkillHeader}
                </span>
                <p
                  className="text-sm tracking-[0.2em]"
                  style={{ color: charData.colors.accent }}
                >
                  🔥 {localizedSkill}
                </p>
              </div>

              {/* Story */}
              <div className="mt-4">
                <span className="text-[10px] text-muted block uppercase tracking-widest mb-2 font-arcade">
                  {t.bioHeader}
                </span>
                <p className="text-xs text-muted leading-6 bg-bg/30 p-4 border border-line/50 rounded-none">
                  {localizedStory}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-line/50 pt-4 flex justify-between items-center text-[9px] text-muted font-arcade">
              <span>{t.classPrefix} {charData.className.toUpperCase()}</span>
              <span>{t.seedPrefix} #{decoded.slice(0, 8)}...</span>
            </div>
          </div>

          {/* Activity and Tokens Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            <div className="pixel-glass-card p-6 flex flex-col justify-between fade-in fade-in-delay-2">
              <div>
                <h2 className="text-sm text-muted tracking-[0.25em] mb-4">
                  {t.activityTitle}
                </h2>
                <MonthlyChart series={monthlySeries} locale={locale} />
              </div>
              <div className="flex justify-between text-xs text-muted mt-3">
                <span>
                  {t.totalTxBottomLabel}{' '}
                  {metrics.txCount.toLocaleString(locale === 'en' ? 'en-US' : 'ja-JP')}
                  {report.txCountIsLowerBound && '+'}
                </span>
                <span>{t.activeDaysLabel(metrics.activeDays)}</span>
              </div>
            </div>

            <div className="pixel-glass-card p-6 fade-in fade-in-delay-2">
              <h2 className="text-sm text-muted tracking-[0.25em] mb-4">
                {t.txTypeTitle}
              </h2>
              <div className="flex flex-col gap-3">
                {topTypes.length === 0 && (
                  <p className="text-muted text-xs">{t.noActivity}</p>
                )}
                {topTypes.map(([type, count]) => (
                  <div key={type}>
                    <div className="flex justify-between text-xs mb-1">
                      <span>{getTypeLabel(type, locale)}</span>
                      <span className="text-muted">{count}{t.txCountSuffix}</span>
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
                <span>{t.walletAgeLabel(metrics.walletAgeDays)}</span>
                <span>{t.programsLabel(metrics.uniquePrograms)}</span>
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-6 fade-in fade-in-delay-3">
              <WeeklyWalletDigestCard
                portfolio={portfolio}
                locale={locale}
                addressLabel={localizedDemoLabel || shortAddress(decoded)}
              />
              <TokenList portfolio={portfolio} locale={locale} />
            </div>
          </div>

        </div>

      </div>

      <footer className="flex items-center justify-between mt-4">
        <ShareActions
          text={
            locale === 'en'
              ? `My Solana wallet is Lv.${stats.level} [${localizedRarity}] ${localizedStage}! #Solavatar`
              : `ぼくのSolanaウォレットは Lv.${stats.level} [${localizedRarity}] ${localizedStage} だった！ #Solavatar`
          }
        />
        <Link href="/" className="text-xs text-muted hover:text-ink">
          {locale === 'en' ? '◀ Check Another Address' : '◀ べつのアドレスをみる'}
        </Link>
      </footer>
    </main>
  );
}
