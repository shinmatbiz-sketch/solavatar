import { NextResponse, type NextRequest } from 'next/server';
import { generateCharacterData } from '@/lib/skinGenerator';
import { encodePngRgba } from '@/lib/skin/pngCodec';
import { getWalletReport, ReportError, BASE58_ADDRESS } from '@/lib/report';
import { isDemoAddress } from '@/lib/fixtures';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ address: string }> },
) {
  const { address } = await params;

  let decoded = address;
  try {
    decoded = decodeURIComponent(address);
  } catch {
    return NextResponse.json(
      { error: 'Solanaアドレスの形式が正しくありません' },
      { status: 400 },
    );
  }

  if (!isDemoAddress(decoded) && !BASE58_ADDRESS.test(decoded)) {
    return NextResponse.json(
      { error: 'Solanaアドレスの形式が正しくありません' },
      { status: 400 },
    );
  }

  const { searchParams } = new URL(request.url);
  const stageParam = searchParams.get('stage');

  if (stageParam !== null) {
    if (!/^[0-6]$/.test(stageParam)) {
      return NextResponse.json(
        { error: 'stage must be an integer between 0 and 6' },
        { status: 400 },
      );
    }

    const stageNum = parseInt(stageParam, 10);

    const charData = generateCharacterData(decoded, stageNum);
    const pngBytes = encodePngRgba(64, 64, charData.skinPixels);

    return new Response(Buffer.from(pngBytes), {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }

  // stage omitted -> look up via getWalletReport
  try {
    const report = await getWalletReport(decoded);
    const charData = generateCharacterData(report.address, report.stats.stage);
    const pngBytes = encodePngRgba(64, 64, charData.skinPixels);

    return new Response(Buffer.from(pngBytes), {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=300',
      },
    });
  } catch (err) {
    if (err instanceof ReportError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: 'スキンデータの取得に失敗しました' },
      { status: 500 },
    );
  }
}
