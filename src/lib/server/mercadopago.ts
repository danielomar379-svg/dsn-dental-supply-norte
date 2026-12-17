import 'server-only';

const API = 'https://api.mercadopago.com';
const token = () => process.env.MERCADOPAGO_ACCESS_TOKEN || '';
const site = (origin: string) => process.env.NEXT_PUBLIC_SITE_URL || origin;

/** Creates a Checkout Pro preference for the whole order (total computed by the database). */
export async function createPreference(o: { folio: string; accessKey: string; total: number; email?: string; origin: string }) {
  const base = site(o.origin);
  const back = `${base}/pedido/${o.folio}?k=${o.accessKey}`;
  const res = await fetch(`${API}/checkout/preferences`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': `pref-${o.folio}` },
    body: JSON.stringify({
      items: [{ id: o.folio, title: `Pedido ${o.folio} · DSN Dental Supply Norte`, quantity: 1, currency_id: 'MXN', unit_price: o.total }],
      payer: o.email ? { email: o.email } : undefined,
      external_reference: o.folio,
      back_urls: { success: back, pending: back, failure: back },
      auto_return: 'approved',
      notification_url: `${base}/api/payments/mercadopago`,
      statement_descriptor: 'DSN DENTAL',
    }),
  });
  if (!res.ok) throw new Error(`mp ${res.status}`);
  const j = await res.json();
  return (j.init_point as string) || null;
}

/** Reads a payment straight from Mercado Pago, so a webhook body is never trusted on its own. */
export async function fetchPayment(id: string) {
  const res = await fetch(`${API}/v1/payments/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${token()}` }, cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}
