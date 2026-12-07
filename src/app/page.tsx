import Link from 'next/link';
import { AddressForm } from '@/components/AddressForm';
import {
  HomeDemoAvatars,
  type HomeDemoAvatarItem,
} from '@/components/HomeDemoAvatars';
import { BitBadge, BitCard, BitLinkButton } from '@/components/ui/8bit';
import {
  COMPANION_PRESET_TOKENS,
  getMarketPulseSafe,
} from '@/lib/coingecko';
import { generateAvatarSvg, generateCharacterData } from '@/lib/skinGenerator';
import {
  DEMO_METRIC_PROFILES,
  DEMO_PROFILES,
  makeDemoHistory,
} from '@/lib/fixtures';
import { aggregateMetrics } from '@/lib/metrics';
import { computeStats } from '@/lib/scoring';
import { getServerLocale } from '@/lib/i18n/server';
import { getMessages } from '@/lib/i18n/messages';
import { getLocalizedElement } from '@/lib/skin/data';

export default async function Home() {
  const [locale, pulse] = await Promise.all([
    getServerLocale(),
    getMarketPulseSafe(),
  ]);
  const msg = getMessages(locale);

  const quickPresets = COMPANION_PRESET_TOKENS.slice(0, 3);
  const liveTrending = pulse ? pulse.trendingTokens.slice(0, 3) : [];
  const moodEmoji =
    pulse?.mood === 'sunny' ? '☀️' : pulse?.mood === 'stormy' ? '⛈️' : '🌤️';
  const sourceBadge =
    pulse?.dataSource === 'pro'
      ? 'CoinGecko Pro/Analyst API'
      : pulse?.dataSource === 'demo'
        ? 'CoinGecko Demo API'
        : 'GeckoTerminal API';

  const demos: HomeDemoAvatarItem[] = [
    ...Object.entries(DEMO_PROFILES).map(([address, profile]) => ({
      address,
      label:
        msg.home.demos.find((d) => d.addr === address)?.title ??
        profile.label,
      stats: computeStats(
        aggregateMetrics(makeDemoHistory(address), new Date()),
      ),
    })),
    ...Object.entries(DEMO_METRIC_PROFILES).map(([address, profile]) => ({
      address,
      label:
        msg.home.demos.find((d) => d.addr === address)?.title ??
        profile.label,
      stats: computeStats(profile.metrics),
    })),
  ].map((d) => {
    const charData = generateCharacterData(d.address, d.stats.stage);
    return {
      address: d.address,
      label: d.label,
      level: d.stats.level,
      stage: d.stats.stage,
      rarity: d.stats.rarity,
      name: charData.name,
      element: charData.element,
      elementLabel: getLocalizedElement(charData.element, locale),
      className: charData.className,
      colors: charData.colors,
      skinPixels: charData.skinPixels,
      svg: generateAvatarSvg(d.address, d.stats.stage),
    };
  });

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 gap-12">
      <header className="text-center fade-in">
        <p className="text-accent text-[10px] sm:text-xs tracking-[0.3em] mb-4 font-arcade">
          ▚▚ {msg.home.kicker} ▞▞
        </p>
        <h1 className="text-3xl sm:text-5xl font-arcade leading-tight">
          SOLAVATAR<span className="blink text-accent">_</span>
        </h1>
        <p className="mt-5 text-muted max-w-md mx-auto text-sm leading-6">
          {msg.home.description}
        </p>
      </header>

      {/* S-1: Live CoinGecko Consumer Hub */}
      <section className="w-full max-w-4xl fade-in">
        <BitCard tone="accent" className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <BitBadge tone="warning">NEW · LONG TAIL HACKATHON</BitBadge>
              <BitBadge tone="success">{sourceBadge}</BitBadge>
            </div>
            {pulse && pulse.solPriceUsd > 0 && (
              <div className="border-2 border-line-dim bg-bg px-3 py-1 text-xs">
                <span className="mr-1">{moodEmoji}</span>
                <span className="text-muted">SOL </span>
                <strong className="text-ink">
                  ${pulse.solPriceUsd.toFixed(2)}
                </strong>{' '}
                <span
                  className={
                    pulse.solChange24hPct >= 0 ? 'text-accent' : 'text-danger'
                  }
                >
                  ({pulse.solChange24hPct >= 0 ? '+' : ''}
                  {pulse.solChange24hPct.toFixed(1)}% 24h)
                </span>
              </div>
            )}
          </div>

          <p className="mt-3 text-sm text-ink">
            {locale === 'en'
              ? 'Check any Solana token in plain English before swapping, or spot fake pools in the 60-second Rug Detective quiz.'
              : '買う前に6項目でかんたんトークン安全チェック！60秒あやしいコイン見分けクイズでも今すぐ遊べます。'}
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <BitLinkButton href="/companion" variant="success" size="lg">
              {locale === 'en'
                ? '🛡️ 6-Check Token Safety'
                : '🛡️ 買う前の6項目 安全チェック'}
            </BitLinkButton>
            <BitLinkButton
              href="/companion?tab=quiz"
              variant="primary"
              size="lg"
            >
              {locale === 'en'
                ? '🔍 Play 60s Rug Detective Quiz'
                : '🔍 60秒あやしいコイン見分けクイズ'}
            </BitLinkButton>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-line-dim/60 pt-3 text-xs">
            <span className="text-[11px] text-muted">
              {locale === 'en' ? '1-Tap Check:' : '1タップ診断:'}
            </span>
            {quickPresets.map((p) => (
              <Link
                key={p.mint}
                href={`/companion?mint=${encodeURIComponent(p.mint)}`}
                className="border-2 border-line-dim bg-bg px-2.5 py-1 text-[11px] font-bold text-ink hover:border-accent hover:text-accent"
              >
                {p.symbol}
              </Link>
            ))}
            {liveTrending.map((tr) => (
              <Link
                key={tr.mint}
                href={`/companion?mint=${encodeURIComponent(tr.mint)}`}
                className="border-2 border-line-dim bg-bg px-2.5 py-1 text-[11px] text-ink hover:border-amber"
              >
                <span className="font-bold">🔥 {tr.symbol}</span>{' '}
                <span
                  className={
                    tr.change24hPct >= 0 ? 'text-accent' : 'text-danger'
                  }
                >
                  {tr.change24hPct >= 0 ? '+' : ''}
                  {tr.change24hPct.toFixed(1)}%
                </span>
              </Link>
            ))}
          </div>

          <p className="mt-3 text-[10px] text-muted">
            Data by{' '}
            <a
              href="https://www.geckoterminal.com/?utm_source=solavatar&utm_medium=referral"
              target="_blank"
              rel="noreferrer"
              className="text-accent underline"
            >
              GeckoTerminal
            </a>{' '}
            &amp;{' '}
            <a
              href="https://www.coingecko.com/en/api?utm_source=solavatar&utm_medium=referral"
              target="_blank"
              rel="noreferrer"
              className="text-accent underline"
            >
              Powered by CoinGecko API
            </a>
            <span className="ml-2">
              {locale === 'en'
                ? '— Safety signals and scores are computed by Solavatar (not official CoinGecko fields).'
                : '— ※安全判定・スコアは Solavatar 独自の算出結果であり、CoinGecko 公式の評価値ではありません。'}
            </span>
          </p>
        </BitCard>
      </section>

      <AddressForm />

      {demos.length > 0 && (
        <HomeDemoAvatars
          heading={msg.home.demoHeading}
          demos={demos}
          locale={locale}
        />
      )}
    </main>
  );
}
