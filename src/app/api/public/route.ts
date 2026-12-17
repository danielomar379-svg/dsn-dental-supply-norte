import { NextResponse } from 'next/server';
import { getPublicData } from '@/lib/server/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getPublicData();
    return NextResponse.json(data, { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' } });
  } catch {
    return NextResponse.json({ error: 'No disponible' }, { status: 503 });
  }
}
