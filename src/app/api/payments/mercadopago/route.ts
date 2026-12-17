import { NextResponse } from 'next/server';
import { fetchPayment } from '@/lib/server/mercadopago';
import { recordPayment, paymentsEnabled } from '@/lib/server/store';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!paymentsEnabled) return NextResponse.json({ ok: false }, { status: 404 });
  const url = new URL(req.url);
  let body: any = {};
  try { body = await req.json(); } catch {}
  const type = body?.type || url.searchParams.get('type') || url.searchParams.get('topic');
  const id = body?.data?.id || url.searchParams.get('data.id') || url.searchParams.get('id');
  if (type !== 'payment' || !id) return NextResponse.json({ ok: true });
  const p = await fetchPayment(String(id));
  if (!p?.external_reference) return NextResponse.json({ ok: true });
  try {
    await recordPayment(String(p.external_reference), String(p.status), { id: String(p.id), method: p.payment_method_id, amount: p.transaction_amount, status_detail: p.status_detail });
  } catch { return NextResponse.json({ ok: false }, { status: 500 }); }
  return NextResponse.json({ ok: true });
}
