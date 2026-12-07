interface CoinGeckoAttributionProps {
  locale?: 'ja' | 'en';
  prefix?: string;
  disclaimer?: string;
  showHackathonLockup?: boolean;
  align?: 'left' | 'center';
  className?: string;
}

export function CoinGeckoAttribution({
  locale = 'en',
  prefix,
  disclaimer,
  showHackathonLockup = false,
  align = 'left',
  className = '',
}: CoinGeckoAttributionProps) {
  const defaultPrefix =
    prefix ?? (locale === 'en' ? 'Data by' : 'データ提供:');
  const justifyCls = align === 'center' ? 'justify-center text-center' : '';

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[10px] text-muted ${justifyCls} ${className}`}
    >
      <a
        href="https://www.coingecko.com/en/api?utm_source=solavatar&utm_medium=referral"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="CoinGecko API"
        className="inline-flex items-center gap-1.5 hover:opacity-85"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brands/cg-symbol.svg"
          alt="CoinGecko"
          className="h-4 w-4 shrink-0"
        />
      </a>

      {showHackathonLockup && (
        <a
          href="https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="CoinGecko API x Superteam"
          className="inline-flex items-center hover:opacity-85"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brands/cg-api-x-superteam-on-dark.svg"
            alt="CoinGecko API x Superteam"
            className="h-4 w-auto shrink-0"
          />
        </a>
      )}

      <span>
        {defaultPrefix}{' '}
        <a
          href="https://www.geckoterminal.com/?utm_source=solavatar&utm_medium=referral"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline hover:opacity-80"
        >
          GeckoTerminal
        </a>{' '}
        &amp;{' '}
        <a
          href="https://www.coingecko.com/en/api?utm_source=solavatar&utm_medium=referral"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline hover:opacity-80"
        >
          Powered by CoinGecko API
        </a>
      </span>

      {disclaimer && <span className="text-muted/90">{disclaimer}</span>}
    </div>
  );
}
