import { NextResponse } from 'next/server';
import { describe, type CartLine } from '@/lib/cart';
import { submitRequest, friendlyError, RequestError, paymentsEnabled } from '@/lib/server/store';
import { createPreference } from '@/lib/server/mercadopago';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 }); }
  const kind = body?.kind === 'pedido' ? 'pedido' : 'cotizacion';
  const lines: CartLine[] = Array.isArray(body?.items) ? body.items.slice(0, 60) : [];
  // Labels and keys are rebuilt from the catalog on the server; the browser only says what and how many.
  const items = [];
  for (const l of lines) {
    const d = describe({ productId: String(l.productId || ''), variant: l.variant ? String(l.variant) : undefined, ref: l.ref ? String(l.ref) : undefined, opts: l.opts && typeof l.opts === 'object' ? l.opts : undefined });
    if (!d) return NextResponse.json({ error: 'Hay un artículo que ya no está en el catálogo. Quítalo e inténtalo de nuevo.' }, { status: 422 });
    items.push({ refKey: d.refKey, priceKey: d.priceKey, productId: d.productId, label: d.label, detail: d.detail, qty: Number(l.qty) });
  }
  const c = body?.customer || {};
  const customer = Object.fromEntries(['name','email','phone','clinic','specialty','city','state','country','comments','address','zip','rfc'].map((k) => [k, typeof c[k] === 'string' ? c[k] : undefined]));
  Object.assign(customer, { consent: c.consent === true, invoice: c.invoice === true });
  try {
    const res = await submitRequest(kind, { idempotencyKey: String(body?.idempotencyKey || ''), customer, items });
    let payUrl: string | null = null;
    if (kind === 'pedido' && paymentsEnabled && res.total) {
      try { payUrl = await createPreference({ folio: res.folio, accessKey: res.accessKey, total: Number(res.total), email: customer.email as string | undefined, origin: new URL(req.url).origin }); }
      catch { payUrl = null; }
    }
    return NextResponse.json({ ...res, payUrl, paymentsEnabled });
  } catch (e) {
    const code = e instanceof RequestError ? e.code : 'error';
    return NextResponse.json({ error: friendlyError(code), code }, { status: code === 'error' ? 500 : 422 });
  }
}
