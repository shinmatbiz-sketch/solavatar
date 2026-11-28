import { ImageResponse } from 'next/og';
import { generateCharacterPixels } from '@/lib/character';
import { shortAddress } from '@/lib/labels';
import { getBattlePayload } from '@/lib/battleServer';

export const alt = 'Solavatar — 3D VS Arena Battle';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const BOX = 240;

function toAscii(str: string): string {
  return str.replace(/[^\x20-\x7E]/g, '').trim();
}

function toAsciiElement(el: string): string {
  if (el.startsWith('Angel')) return 'ANGEL';
  return toAscii(el).toUpperCase();
}

export default async function Image({
  params,
}: {
  params: Promise<{ p1: string; p2: string }>;
}) {
  const { p1, p2 } = await params;

  let decodedP1 = p1;
  let decodedP2 = p2;
  try {
    decodedP1 = decodeURIComponent(p1);
    decodedP2 = decodeURIComponent(p2);
  } catch {
    // Keep raw string if URI decode fails
  }

  let p1Pixels;
  let p2Pixels;
  let p1Label = toAscii(shortAddress(decodedP1));
  let p2Label = toAscii(shortAddress(decodedP2));
  let p1Meta = 'FIGHTER 1';
  let p2Meta = 'FIGHTER 2';
  let winnerText = 'ARENA MATCH';
  let matchDetail = 'VS BATTLE';
  let p1Score = 0;
  let p2Score = 0;

  try {
    const payload = await getBattlePayload(decodedP1, decodedP2);
    const { result } = payload;
    p1Pixels = generateCharacterPixels(decodedP1, result.p1.stats.stage);
    p2Pixels = generateCharacterPixels(decodedP2, result.p2.stats.stage);

    p1Label = toAscii(result.p1.displayName);
    p2Label = toAscii(result.p2.displayName);
    p1Meta = `LV.${result.p1.stats.level} ${toAscii(result.p1.className).toUpperCase()} [${toAsciiElement(result.p1.element)}]`;
    p2Meta = `LV.${result.p2.stats.level} ${toAscii(result.p2.className).toUpperCase()} [${toAsciiElement(result.p2.element)}]`;
    p1Score = result.p1.stats.total;
    p2Score = result.p2.stats.total;

    winnerText =
      result.winner === 'p1' ? `WINNER: ${p1Label}` : `WINNER: ${p2Label}`;
    matchDetail = `${result.finishReason} IN ${result.totalTurns} TURNS`;
  } catch {
    p1Pixels = generateCharacterPixels(decodedP1, 0);
    p2Pixels = generateCharacterPixels(decodedP2, 0);
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '40px 50px',
          background: '#0b0e1d',
          color: '#eef1ff',
        }}
      >
        {/* Top Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 28,
              color: '#62e6a8',
              letterSpacing: 6,
              fontWeight: 'bold',
            }}
          >
            SOLAVATAR ARENA
          </div>
          <div
            style={{
              display: 'flex',
              padding: '6px 18px',
              background: '#1b2140',
              border: '2px solid #2f7a5c',
              fontSize: 18,
              color: '#ffc46b',
              letterSpacing: 2,
            }}
          >
            3D VS ARCADE
          </div>
        </div>

        {/* Center Matchup Area */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            gap: 20,
          }}
        >
          {/* P1 Box */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: 340,
              gap: 12,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                padding: 12,
                background: '#1b2140',
                border: '4px solid #62e6a8',
              }}
            >
              {p1Pixels.grid.map((row, y) => (
                <div key={y} style={{ display: 'flex' }}>
                  {row.map((cell, x) => (
                    <div
                      key={x}
                      style={{
                        width: Math.floor(BOX / p1Pixels.size),
                        height: Math.floor(BOX / p1Pixels.size),
                        background:
                          cell === '.' ? 'transparent' : p1Pixels.colors[cell],
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: 24,
                fontWeight: 'bold',
                color: '#62e6a8',
              }}
            >
              {p1Label}
            </div>
            <div style={{ display: 'flex', fontSize: 16, color: '#98a1cb' }}>
              {p1Meta}
            </div>
            {p1Score > 0 && (
              <div style={{ display: 'flex', fontSize: 18, color: '#eef1ff' }}>
                SCORE: {p1Score}
              </div>
            )}
          </div>

          {/* VS Center Info */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
              width: 380,
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: 64,
                fontWeight: 'bold',
                color: '#ff7d92',
                letterSpacing: 4,
              }}
            >
              VS
            </div>
            <div
              style={{
                display: 'flex',
                padding: '10px 24px',
                background: '#ffc46b',
                color: '#0b0e1d',
                fontSize: 22,
                fontWeight: 'bold',
                borderRadius: 4,
                textAlign: 'center',
              }}
            >
              {winnerText}
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: 20,
                color: '#98a1cb',
                letterSpacing: 2,
              }}
            >
              {matchDetail}
            </div>
          </div>

          {/* P2 Box */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: 340,
              gap: 12,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                padding: 12,
                background: '#1b2140',
                border: '4px solid #ff7d92',
              }}
            >
              {p2Pixels.grid.map((row, y) => (
                <div key={y} style={{ display: 'flex' }}>
                  {row.map((cell, x) => (
                    <div
                      key={x}
                      style={{
                        width: Math.floor(BOX / p2Pixels.size),
                        height: Math.floor(BOX / p2Pixels.size),
                        background:
                          cell === '.' ? 'transparent' : p2Pixels.colors[cell],
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: 24,
                fontWeight: 'bold',
                color: '#ff7d92',
              }}
            >
              {p2Label}
            </div>
            <div style={{ display: 'flex', fontSize: 16, color: '#98a1cb' }}>
              {p2Meta}
            </div>
            {p2Score > 0 && (
              <div style={{ display: 'flex', fontSize: 18, color: '#eef1ff' }}>
                SCORE: {p2Score}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            fontSize: 16,
            color: '#62e6a8',
            letterSpacing: 3,
          }}
        >
          solavatar.xyz/playground
        </div>
      </div>
    ),
    { ...size },
  );
}
