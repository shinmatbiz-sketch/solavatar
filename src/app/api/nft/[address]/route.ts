import { NextResponse } from 'next/server';
import { buildNftMetadata } from '@/lib/nft/metadata';
import { getWalletReport, ReportError } from '@/lib/report';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ address: string }> },
) {
  const { address } = await params;
  const decoded = decodeURIComponent(address);
  try {
    const report = await getWalletReport(decoded);
    const origin = new URL(req.url).origin;
    return NextResponse.json(buildNftMetadata(report, origin), {
      headers: { 'Cache-Control': 'public, max-age=300' },
    });
  } catch (e) {
    if (e instanceof ReportError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    return NextResponse.json({ error: 'internal error' }, { status: 500 });
  }
}
