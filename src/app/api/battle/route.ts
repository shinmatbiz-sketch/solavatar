import { NextResponse, type NextRequest } from 'next/server';
import { getBattlePayload } from '@/lib/battleServer';
import { ReportError } from '@/lib/report';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const p1 = searchParams.get('p1');
  const p2 = searchParams.get('p2');

  if (!p1 || !p2) {
    return NextResponse.json(
      { error: 'p1 and p2 query parameters are required' },
      { status: 400 },
    );
  }

  try {
    const payload = await getBattlePayload(p1, p2);
    return NextResponse.json(payload, { status: 200 });
  } catch (err) {
    if (err instanceof ReportError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: '対戦データの生成に失敗しました' },
      { status: 500 },
    );
  }
}
