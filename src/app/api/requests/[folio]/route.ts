import { NextResponse } from 'next/server';
import { getRequest } from '@/lib/server/store';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, ctx: { params: Promise<{ folio: string }> }) {
  const { folio } = await ctx.params;
  const key = new URL(req.url).searchParams.get('k') || '';
  if (!/^DSN-[CP]-\d{6}-[A-F0-9]{5}$/.test(folio) || !/^[a-f0-9]{32}$/.test(key)) return NextResponse.json({ error: 'No encontrado' }, { status: 404 });
  try {
    const r = await getRequest(folio, key);
    if (!r) return NextResponse.json({ error: 'No encontrado' }, { status: 404 });
    return NextResponse.json(r, { headers: { 'Cache-Control': 'no-store' } });
  } catch { return NextResponse.json({ error: 'No disponible' }, { status: 503 }); }
}
