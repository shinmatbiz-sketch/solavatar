import { ImageResponse } from 'next/og';
import { generateCharacterPixels } from '@/lib/character';
import { shortAddress } from '@/lib/labels';
import { getWalletReport } from '@/lib/report';

export const alt = 'Solavatar — wallet avatar';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Character box stays ~384px regardless of 12/16 grid size. */
const BOX = 384;

// Satori's built-in font has no CJK glyphs, so the card is latin-only.
const STAT_ROWS: { key: 'strength' | 'charm' | 'vitality' | 'wisdom' | 'curiosity'; label: string }[] = [
  { key: 'strength', label: 'STR' },
  { key: 'charm', label: 'CHA' },
  { key: 'vitality', label: 'VIT' },
  { key: 'wisdom', label: 'WIS' },
  { key: 'curiosity', label: 'CUR' },
];

export default async function Image({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = await params;
  const decoded = decodeURIComponent(address);

  let pixels;
  let statsView: { label: string; value: number }[] = [];
  let headline = 'SOLAVATAR';
  let sub = shortAddress(decoded);

  try {
    const report = await getWalletReport(decoded);
    pixels = generateCharacterPixels(decoded, report.stats.stage);
    statsView = STAT_ROWS.map((r) => ({
      label: r.label,
      value: report.stats[r.key],
    }));
    headline = `LV.${report.stats.level} ${report.stats.stageName.toUpperCase()}`;
  } catch {
    pixels = generateCharacterPixels(decoded, 0);
    sub = 'wallet monster';
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 80,
          background: '#0b0e1d',
          color: '#eef1ff',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            padding: 24,
            background: '#1b2140',
            border: '6px solid #2f7a5c',
          }}
        >
          {pixels.grid.map((row, y) => (
            <div key={y} style={{ display: 'flex' }}>
              {row.map((cell, x) => (
                <div
                  key={x}
                  style={{
                    width: Math.floor(BOX / pixels.size),
                    height: Math.floor(BOX / pixels.size),
                    background:
                      cell === '.' ? 'transparent' : pixels.colors[cell],
                  }}
                />
              ))}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', fontSize: 40, color: '#62e6a8', letterSpacing: 10 }}>
            SOLAVATAR
          </div>
          <div style={{ display: 'flex', fontSize: 64 }}>{headline}</div>
          <div style={{ display: 'flex', fontSize: 30, color: '#98a1cb' }}>{sub}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
            {statsView.map((s) => (
              <div
                key={s.label}
                style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 26 }}
              >
                <div style={{ display: 'flex', width: 80, color: '#98a1cb' }}>{s.label}</div>
                <div
                  style={{
                    display: 'flex',
                    width: 300,
                    height: 16,
                    background: '#0b0e1d',
                    border: '2px solid #2b3157',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      width: `${s.value}%`,
                      background: '#62e6a8',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', color: '#62e6a8' }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
