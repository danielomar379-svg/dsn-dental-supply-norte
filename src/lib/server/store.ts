import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

export type PublicSettings = {
  businessName: string; tagline: string; authorizedDistributor: boolean;
  whatsapp: string | null; phone: string | null; email: string | null; address: string | null;
  city: string | null; hours: string | null; showVitesa: boolean; currency: string; pricesIncludeVat: boolean;
};
export type PriceRow = { ref_key: string; price_mxn: number | null; available: boolean };
export type FlagRow = { product_id: string; featured: boolean | null; archived: boolean; editorial_status: string };
export type PublicData = { settings: PublicSettings; prices: Record<string, PriceRow>; flags: Record<string, FlagRow>; backend: 'supabase' | 'local'; payments: boolean };

export const DEFAULT_SETTINGS: PublicSettings = {
  businessName: 'DSN Dental Supply Norte', tagline: 'Distribuidor de equipos e insumos dentales', authorizedDistributor: true,
  whatsapp: null, phone: null, email: null, address: null, city: null, hours: null, showVitesa: true, currency: 'MXN', pricesIncludeVat: true,
};

const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPA_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const usingSupabase = Boolean(SUPA_URL && SUPA_KEY);
export const paymentsEnabled = Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN);

const supa = () => createClient(SUPA_URL!, SUPA_KEY!, { auth: { persistSession: false } });

/* ── Local fallback: a JSON file, used only when Supabase is not configured (local development). ── */
const LOCAL = path.join(process.cwd(), '.data', 'store.json');
type LocalDb = { settings: PublicSettings; prices: PriceRow[]; flags: FlagRow[]; requests: any[] };
let queue: Promise<unknown> = Promise.resolve();
async function readLocal(): Promise<LocalDb> {
  try { return JSON.parse(await fs.readFile(LOCAL, 'utf8')); }
  catch { return { settings: DEFAULT_SETTINGS, prices: [], flags: [], requests: [] }; }
}
function writeLocal(mut: (db: LocalDb) => any) {
  const run = queue.then(async () => {
    const db = await readLocal();
    const result = mut(db);
    await fs.mkdir(path.dirname(LOCAL), { recursive: true });
    await fs.writeFile(LOCAL, JSON.stringify(db, null, 1));
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

export async function getPublicData(): Promise<PublicData> {
  if (usingSupabase) {
    const s = supa();
    const [st, pr, fl] = await Promise.all([
      s.from('settings').select('value').eq('key', 'public').maybeSingle(),
      s.from('prices').select('ref_key,price_mxn,available'),
      s.from('product_flags').select('product_id,featured,archived,editorial_status'),
    ]);
    if (st.error || pr.error || fl.error) throw new Error('No se pudo leer la configuración pública');
    return {
      settings: { ...DEFAULT_SETTINGS, ...(st.data?.value || {}) },
      prices: Object.fromEntries((pr.data || []).map((p: any) => [p.ref_key, { ...p, price_mxn: p.price_mxn == null ? null : Number(p.price_mxn) }])),
      flags: Object.fromEntries((fl.data || []).map((f: any) => [f.product_id, f])),
      backend: 'supabase', payments: paymentsEnabled,
    };
  }
  const db = await readLocal();
  return {
    settings: { ...DEFAULT_SETTINGS, ...db.settings },
    prices: Object.fromEntries(db.prices.map((p) => [p.ref_key, p])),
    flags: Object.fromEntries(db.flags.map((f) => [f.product_id, f])),
    backend: 'local', payments: paymentsEnabled,
  };
}

export class RequestError extends Error { constructor(public code: string) { super(code); } }

const ERRORS: Record<string, string> = {
  nombre_requerido: 'Escribe tu nombre.', contacto_requerido: 'Deja un correo o un teléfono para responderte.',
  correo_invalido: 'Revisa el formato del correo.', consentimiento_requerido: 'Necesitamos tu autorización para usar tus datos de contacto.',
  correo_y_telefono_requeridos: 'Para una compra necesitamos correo y teléfono.', direccion_requerida: 'Completa la dirección de envío, código postal, ciudad y estado.',
  carrito_vacio: 'Tu selección está vacía.', cantidad_invalida: 'Revisa las cantidades (de 1 a 999).', articulo_invalido: 'Hay un artículo que no reconocemos.',
  demasiados_articulos: 'Son demasiados renglones para una sola solicitud.', clave_invalida: 'Recarga la página e inténtalo de nuevo.',
};
export function friendlyError(code: string) {
  if (code.startsWith('sin_precio:')) return `«${code.slice(11)}» no tiene precio de venta en línea. Puedes cotizarlo.`;
  return ERRORS[code] || 'No pudimos registrar la solicitud. Inténtalo de nuevo.';
}

function pgCode(msg: string) { const m = msg.match(/([a-z_]+(:.*)?)$/); return m ? m[1] : 'error'; }

export async function submitRequest(kind: 'cotizacion' | 'pedido', payload: any): Promise<{ folio: string; accessKey: string; total?: number; duplicate?: boolean }> {
  if (usingSupabase) {
    const { data, error } = await supa().rpc(kind === 'pedido' ? 'submit_order' : 'submit_quote', { payload });
    if (error) throw new RequestError(pgCode(error.message));
    return data as any;
  }
  // Local mode mirrors the database rules so behaviour is identical in development.
  return writeLocal((db) => {
    const idem = String(payload.idempotencyKey || '');
    if (idem.length < 16) throw new RequestError('clave_invalida');
    const dup = db.requests.find((r) => r.idempotency_key === idem);
    if (dup) return { folio: dup.folio, accessKey: dup.access_key, total: dup.total_mxn, duplicate: true };
    const c = payload.customer || {};
    const clean = (v: any, n: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null);
    if (!clean(c.name, 120)) throw new RequestError('nombre_requerido');
    if (!clean(c.email, 160) && !clean(c.phone, 40)) throw new RequestError('contacto_requerido');
    if (c.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)) throw new RequestError('correo_invalido');
    if (c.consent !== true) throw new RequestError('consentimiento_requerido');
    if (kind === 'pedido') {
      if (!clean(c.email, 160) || !clean(c.phone, 40)) throw new RequestError('correo_y_telefono_requeridos');
      if (!clean(c.address, 300) || !clean(c.zip, 10) || !clean(c.city, 80) || !clean(c.state, 80)) throw new RequestError('direccion_requerida');
    }
    const items = payload.items;
    if (!Array.isArray(items) || !items.length) throw new RequestError('carrito_vacio');
    let total = 0;
    const out = items.map((it: any) => {
      const qty = Number(it.qty);
      if (!Number.isInteger(qty) || qty < 1 || qty > 999) throw new RequestError('cantidad_invalida');
      if (!clean(it.refKey, 160) || !clean(it.label, 240)) throw new RequestError('articulo_invalido');
      const row: any = { refKey: it.refKey, priceKey: it.priceKey, productId: it.productId, label: it.label, detail: it.detail || null, qty };
      if (kind === 'pedido') {
        const p = db.prices.find((x) => x.ref_key === (it.priceKey || it.refKey));
        if (!p || p.price_mxn == null || !p.available) throw new RequestError('sin_precio:' + it.label);
        row.unitPrice = p.price_mxn; row.lineTotal = p.price_mxn * qty; total += row.lineTotal;
      }
      return row;
    });
    const d = new Date();
    const folio = `${kind === 'pedido' ? 'DSN-P' : 'DSN-C'}-${d.toISOString().slice(2, 10).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').slice(0, 5).toUpperCase()}`;
    const rec = { folio, kind, status: kind === 'pedido' ? 'pendiente_pago' : 'nueva', access_key: crypto.randomBytes(16).toString('hex'), idempotency_key: idem,
      customer: { ...c, consent_at: d.toISOString() }, items: out, total_mxn: kind === 'pedido' ? total : null, payment: {}, created_at: d.toISOString() };
    db.requests.push(rec);
    return { folio, accessKey: rec.access_key, total: rec.total_mxn ?? undefined };
  }) as any;
}

export async function getRequest(folio: string, key: string) {
  if (usingSupabase) {
    const { data, error } = await supa().rpc('get_request', { p_folio: folio, p_key: key });
    if (error) throw new Error('lectura');
    return data as any;
  }
  const db = await readLocal();
  const r = db.requests.find((x) => x.folio === folio && x.access_key === key);
  if (!r) return null;
  return { folio: r.folio, kind: r.kind, status: r.status, items: r.items, total: r.total_mxn, customer: { name: r.customer.name, clinic: r.customer.clinic, city: r.customer.city }, payment: { status: r.payment?.status }, createdAt: r.created_at };
}

export async function recordPayment(folio: string, status: string, payment: Record<string, unknown>) {
  if (usingSupabase) {
    const { error } = await supa().rpc('record_payment', { p_folio: folio, p_secret: process.env.PAYMENT_WEBHOOK_SECRET || '', p_status: status, p_payment: payment });
    if (error) throw new Error(error.message);
    return;
  }
  await writeLocal((db) => {
    const r = db.requests.find((x) => x.folio === folio && x.kind === 'pedido');
    if (r) { r.payment = { ...r.payment, ...payment, status }; if (status === 'approved') r.status = 'pagado'; }
  });
}
