import { ImageResponse } from 'next/og';
import { elementGradient } from '@/components/avatarCanvas';
import { colorToStyle, computeFrontView, generateCharacterData } from '@/lib/skinGenerator';
import { getWalletReport } from '@/lib/report';

export const contentType = 'image/png';

const SIZE = 512;
/** 16x32 front view, cell 14px -> 224x448, centered in 512x512. */
const CELL = 14;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ address: string }> },
) {
  const { address } = await params;
  const decoded = decodeURIComponent(address);

  let stage = 0;
  try {
    stage = (await getWalletReport(decoded)).stats.stage;
  } catch {
    // invalid/unreachable address -> egg-stage placeholder image
  }
  const charData = generateCharacterData(decoded, stage);
  const view = computeFrontView(charData.skinPixels, stage);
  const [bgFrom, bgTo] = elementGradient(charData.element);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: `linear-gradient(135deg, ${bgFrom}, ${bgTo})`,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {view.map((row, y) => (
            <div key={y} style={{ display: 'flex' }}>
              {row.map((c, x) => (
                <div
                  key={x}
                  style={{
                    width: CELL,
                    height: CELL,
                    background: c ? colorToStyle(c) : 'transparent',
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    { width: SIZE, height: SIZE },
  );
}
