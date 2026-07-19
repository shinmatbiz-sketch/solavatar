import { NextResponse } from 'next/server';
import { getWalletReport, ReportError } from '@/lib/report';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ address: string }> },
) {
  const { address } = await params;
  try {
    return NextResponse.json(await getWalletReport(address));
  } catch (e) {
    if (e instanceof ReportError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    return NextResponse.json(
      { error: '不明なエラーが発生しました' },
      { status: 500 },
    );
  }
}
