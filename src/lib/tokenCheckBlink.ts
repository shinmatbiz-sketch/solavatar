import { WRAPPED_SOL_MINT } from './coingecko';
import { formatValue } from './format';
import type { TokenCheckResult } from './tokenCheckService';
import type { SafetyCheckItem } from './tokenSafety';

export const TOKEN_CHECK_ACTION_VERSION = '2.2.1';
export const SOLANA_MAINNET_CAIP2 = 'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp';

export const TOKEN_CHECK_ACTION_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Authorization, Content-Encoding, Accept-Encoding, X-Accept-Action-Version, X-Accept-Blockchain-Ids',
  'X-Action-Version': TOKEN_CHECK_ACTION_VERSION,
  'X-Blockchain-Ids': SOLANA_MAINNET_CAIP2,
};

export interface TokenCheckBlinkParameter {
  name: string;
  label: string;
  required?: boolean;
}

export interface TokenCheckBlinkLink {
  type: 'post' | 'external-link';
  label: string;
  href: string;
  parameters?: TokenCheckBlinkParameter[];
}

export interface TokenCheckBlinkAction {
  type: 'action';
  icon: string;
  title: string;
  description: string;
  label: string;
  links: {
    actions: TokenCheckBlinkLink[];
  };
}

export interface TokenCheckPostChainedResponse {
  type: 'post';
  message: string;
  links: {
    next: {
      type: 'inline';
      action: TokenCheckBlinkAction;
    };
  };
}

export interface TokenCheckExternalLinkResponse {
  type: 'external-link';
  externalLink: string;
}

const CHECK_SHORT_LABELS: Record<SafetyCheckItem['id'], string> = {
  liquidity: 'Pool Cash',
  poolAge: 'Age',
  tradeBalance: 'Flow',
  authorities: 'Switches',
  holderConcentration: 'Holders',
  recentDump: '4h Drop',
};

const QUICK_PRESET_TOKENS = ['SOL', 'BTC', 'ETH', 'JUP'] as const;

function sanitizeOrigin(origin: string): string {
  return origin.replace(/\/+$/, '');
}

function resolveBlinkIcon(imageUrl: string | null, cleanOrigin: string): string {
  if (imageUrl && imageUrl.startsWith('https://') && !/\s/.test(imageUrl)) {
    return imageUrl;
  }
  return `${cleanOrigin}/blink-icon.svg`;
}

function buildInputCheckAction(
  cleanOrigin: string,
  label: string,
): TokenCheckBlinkLink {
  return {
    type: 'post',
    label,
    href: `${cleanOrigin}/api/actions/check?token={token}`,
    parameters: [
      {
        name: 'token',
        label: 'Symbol (SOL, BTC, ETH, JUP, BONK) or mint address',
        required: true,
      },
    ],
  };
}

function buildPresetCheckActions(cleanOrigin: string): TokenCheckBlinkLink[] {
  return QUICK_PRESET_TOKENS.map((sym) => ({
    type: 'post' as const,
    label: `Check ${sym}`,
    href: `${cleanOrigin}/api/actions/check?token=${sym}`,
  }));
}

/** Build the Jupiter swap URL for a Solana token mint. */
export function buildJupiterSwapUrl(mint: string): string {
  if (mint === WRAPPED_SOL_MINT) {
    return 'https://jup.ag/swap/USDC-So11111111111111111111111111111111111111112';
  }
  return `https://jup.ag/swap/SOL-${encodeURIComponent(mint)}`;
}

/** Resolve external-link destination for token check Blink buttons. */
export function resolveTokenCheckExternalLink(
  mint: string,
  action: string | null,
  origin: string,
): string {
  const cleanOrigin = sanitizeOrigin(origin);
  if (action === 'jupiter') {
    return buildJupiterSwapUrl(mint);
  }
  return `${cleanOrigin}/companion?mint=${encodeURIComponent(mint)}`;
}

/** Build the initial discovery Blink metadata for zero-signature token checks. */
export function buildTokenCheckHomeBlink(origin: string): TokenCheckBlinkAction {
  const cleanOrigin = sanitizeOrigin(origin);
  return {
    type: 'action',
    icon: `${cleanOrigin}/blink-icon.svg`,
    title: 'Solavatar Pre-Swap Token Safety Check',
    description:
      'Check any Solana token in plain English before you swap — 6 live checks (Pool Cash, Pool Age, Buy/Sell Flow, Mint/Freeze Switches, Top Holders, 4h Drop). Zero wallet signature required. Data by CoinGecko API & GeckoTerminal (safety signals by Solavatar, not financial advice).',
    label: 'Check Token Safety',
    links: {
      actions: [
        ...buildPresetCheckActions(cleanOrigin),
        buildInputCheckAction(cleanOrigin, 'Check Any Token'),
      ],
    },
  };
}

/** Build a live 6-check safety Blink card for a resolved token. */
export function buildTokenCheckResultBlink(
  result: TokenCheckResult,
  origin: string,
): TokenCheckBlinkAction {
  const cleanOrigin = sanitizeOrigin(origin);
  const { snapshot, report } = result;

  const verdictBadge =
    report.overall === 'safe'
      ? '🟢 SAFE'
      : report.overall === 'caution'
        ? '🟡 CAUTION'
        : '🔴 DANGER';

  const sameNameAndSymbol =
    snapshot.name.trim().toUpperCase() === snapshot.symbol.trim().toUpperCase();
  const tokenTitle = sameNameAndSymbol
    ? snapshot.symbol
    : `${snapshot.symbol} (${snapshot.name})`;
  const title = `${verdictBadge}: ${tokenTitle} — 6-Check Report`;

  const priceText = formatValue(snapshot.priceUsd, null);
  const changeSign = snapshot.change24hPct >= 0 ? '+' : '';
  const changeText = `${changeSign}${snapshot.change24hPct.toFixed(1)}% 24h`;

  const metricsSummary = report.checks
    .map((check) => `${CHECK_SHORT_LABELS[check.id]}: ${check.metricValue}`)
    .join(' | ');

  const dangerWarning =
    report.overall === 'danger'
      ? ' High risk detected — direct swap disabled for safety.'
      : '';

  const description =
    `Price: ${priceText} (${changeText}) | ${metricsSummary}.${dangerWarning} ` +
    'Data by CoinGecko API & GeckoTerminal (safety signals by Solavatar, not financial advice).';

  const encodedMint = encodeURIComponent(snapshot.mint);
  const actions: TokenCheckBlinkLink[] = [];

  if (report.overall === 'safe') {
    actions.push({
      type: 'external-link',
      label: 'Swap Safely on Jupiter',
      href: `${cleanOrigin}/api/actions/check/${encodedMint}?action=jupiter`,
    });
  } else if (report.overall === 'caution') {
    actions.push({
      type: 'external-link',
      label: 'Swap Small (Caution)',
      href: `${cleanOrigin}/api/actions/check/${encodedMint}?action=jupiter`,
    });
  }

  actions.push({
    type: 'external-link',
    label: 'Open Full 6-Check Report',
    href: `${cleanOrigin}/api/actions/check/${encodedMint}?action=report`,
  });
  actions.push(buildInputCheckAction(cleanOrigin, 'Check Another Token'));

  return {
    type: 'action',
    icon: resolveBlinkIcon(snapshot.imageUrl, cleanOrigin),
    title,
    description,
    label:
      report.overall === 'danger'
        ? 'High Risk — View Report'
        : 'View Safety Report',
    links: {
      actions,
    },
  };
}

/** Build a friendly inline retry Blink card when a symbol or mint was not found. */
export function buildTokenCheckNotFoundBlink(
  query: string,
  origin: string,
): TokenCheckBlinkAction {
  const cleanOrigin = sanitizeOrigin(origin);
  const safeQuery = query.trim().slice(0, 48);
  return {
    type: 'action',
    icon: `${cleanOrigin}/blink-icon.svg`,
    title: 'Token Not Found on Solana',
    description:
      `Could not find "${safeQuery}" on Solana DEX pools. Pick a preset or enter a Solana mint address / token symbol (SOL, BTC, ETH, JUP, BONK). ` +
      'Data by CoinGecko API & GeckoTerminal (safety signals by Solavatar, not financial advice).',
    label: 'Try Another Token',
    links: {
      actions: [
        ...buildPresetCheckActions(cleanOrigin),
        buildInputCheckAction(cleanOrigin, 'Check Any Token'),
      ],
    },
  };
}
