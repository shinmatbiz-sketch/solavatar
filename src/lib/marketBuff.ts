import type { DataSourceMode, MarketMood, MarketPulse } from './coingecko';

export interface MarketCondition {
  mood: MarketMood;
  solPriceUsd: number;
  solChange24hPct: number;
  dataSource: DataSourceMode | 'fallback';
  updatedAt: string | null;
  atkMultiplier: number;
  defMultiplier: number;
  critBonus: number;
  evadeBonus: number;
  trendingTopSymbol: string | null;
  trendingTopChange24hPct: number | null;
}

export interface MarketConditionCopy {
  icon: string;
  title: string;
  effect: string;
  sourceLabel: string;
}

export function deriveMarketCondition(
  pulse: MarketPulse | null,
): MarketCondition {
  if (!pulse) {
    return {
      mood: 'calm',
      solPriceUsd: 0,
      solChange24hPct: 0,
      dataSource: 'fallback',
      updatedAt: null,
      atkMultiplier: 1,
      defMultiplier: 1,
      critBonus: 0,
      evadeBonus: 0,
      trendingTopSymbol: null,
      trendingTopChange24hPct: null,
    };
  }

  const top = pulse.trendingTokens[0];
  if (pulse.mood === 'sunny') {
    return {
      mood: 'sunny',
      solPriceUsd: pulse.solPriceUsd,
      solChange24hPct: pulse.solChange24hPct,
      dataSource: pulse.dataSource,
      updatedAt: pulse.updatedAt,
      atkMultiplier: 1.1,
      defMultiplier: 0.95,
      critBonus: 0.06,
      evadeBonus: 0,
      trendingTopSymbol: top?.symbol ?? null,
      trendingTopChange24hPct: top ? top.change24hPct : null,
    };
  }

  if (pulse.mood === 'stormy') {
    return {
      mood: 'stormy',
      solPriceUsd: pulse.solPriceUsd,
      solChange24hPct: pulse.solChange24hPct,
      dataSource: pulse.dataSource,
      updatedAt: pulse.updatedAt,
      atkMultiplier: 0.95,
      defMultiplier: 1.12,
      critBonus: 0,
      evadeBonus: 0.05,
      trendingTopSymbol: top?.symbol ?? null,
      trendingTopChange24hPct: top ? top.change24hPct : null,
    };
  }

  return {
    mood: 'calm',
    solPriceUsd: pulse.solPriceUsd,
    solChange24hPct: pulse.solChange24hPct,
    dataSource: pulse.dataSource,
    updatedAt: pulse.updatedAt,
    atkMultiplier: 1,
    defMultiplier: 1,
    critBonus: 0,
    evadeBonus: 0,
    trendingTopSymbol: top?.symbol ?? null,
    trendingTopChange24hPct: top ? top.change24hPct : null,
  };
}

export function getMarketConditionCopy(
  condition: MarketCondition,
  locale: 'ja' | 'en' = 'ja',
): MarketConditionCopy {
  const sourceLabel =
    condition.dataSource === 'pro'
      ? 'CoinGecko Pro/Analyst API'
      : condition.dataSource === 'demo'
        ? 'CoinGecko Demo API'
        : condition.dataSource === 'public'
          ? 'GeckoTerminal API'
          : 'Standard Arena';

  if (condition.mood === 'sunny') {
    return {
      icon: '☀️',
      title: locale === 'en' ? 'BULLISH ARENA (SUNNY)' : '強気相場フィールド（快晴）',
      effect:
        locale === 'en'
          ? 'ATK +10% / CRIT +6% (DEF -5%)'
          : 'こうげき +10% / クリティカル +6%（ぼうぎょ -5%）',
      sourceLabel,
    };
  }

  if (condition.mood === 'stormy') {
    return {
      icon: '⛈️',
      title: locale === 'en' ? 'STORM ARENA (VOLATILE)' : '嵐相場フィールド（警戒）',
      effect:
        locale === 'en'
          ? 'DEF +12% / EVADE +5% (ATK -5%)'
          : 'ぼうぎょ +12% / かいひ +5%（こうげき -5%）',
      sourceLabel,
    };
  }

  return {
    icon: '🌤️',
    title: locale === 'en' ? 'CALM ARENA (BALANCED)' : '凪相場フィールド（バランス）',
    effect:
      locale === 'en'
        ? 'Balanced stats — pure wallet skill battle'
        : '補正なし — ウォレットの実力どおりのガチンコ勝負',
    sourceLabel,
  };
}
