'use client';
import { createClient, type SupabaseClient, type Session } from '@supabase/supabase-js';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { liteProducts } from '@/lib/cart';
import { money } from '@/lib/cart';
import { Icon } from '@/components/Icon';
import { norm } from '@/lib/search';

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
let client: SupabaseClient | null = null;
const sb = () => (client ||= createClient(URL_!, KEY!, { auth: { persistSession: true, storageKey: 'dsn-admin' } }));

const STATUSES = { cotizacion: ['nueva', 'en_proceso', 'cotizada', 'cerrada'], pedido: ['pendiente_pago', 'pagado', 'pago_rechazado', 'enviado', 'entregado', 'cancelado'] } as const;
const LABEL: Record<string, string> = { nueva: 'Nueva', en_proceso: 'En proceso', cotizada: 'Cotizada', cerrada: 'Cerrada', pendiente_pago: 'Pendiente de pago', pagado: 'Pagado', pago_rechazado: 'Pago rechazado', enviado: 'Enviado', entregado: 'Entregado', cancelado: 'Cancelado' };

async function audit(action: string, detail: unknown) {
  const { data } = await sb().auth.getUser();
  await sb().from('audit_log').insert({ actor: data.user?.email, action, detail });
}

export function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState('solicitudes');
  useEffect(() => {
    if (!URL_ || !KEY) return;
    sb().auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb().auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!session) { setIsAdmin(null); return; }
    sb().rpc('is_admin').then(({ data }) => setIsAdmin(Boolean(data)));
  }, [session]);

  if (!URL_ || !KEY) return <div className="alert warn">El panel requiere Supabase. Configura NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.</div>;
  if (!session) return <Login />;
  if (isAdmin === null) return <div className="skel" style={{ height: 200 }} />;
  if (!isAdmin) return (
    <div className="box" style={{ display: 'grid', gap: 10, maxWidth: 560 }}>
      <h2 style={{ fontSize: '1.2rem' }}>Sin permisos de administración</h2>
      <p className="note">La cuenta {session.user.email} inició sesión, pero no está en la lista de administradores de DSN. Pide a un administrador que la agregue.</p>
      <button className="btn btn-ghost" onClick={() => sb().auth.signOut()}>Cerrar sesión</button>
    </div>
  );
  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="seg" role="tablist">
          {[['solicitudes', 'Solicitudes y pedidos'], ['precios', 'Precios'], ['catalogo', 'Catálogo'], ['ajustes', 'Datos del negocio'], ['historial', 'Historial']].map(([id, n]) => <button key={id} role="tab" aria-pressed={tab === id} onClick={() => setTab(id)}>{n}</button>)}
        </div>
        <span style={{ flex: 1 }} />
        <span className="note">{session.user.email}</span>
        <button className="btn btn-ghost btn-sm" onClick={() => sb().auth.signOut()}>Salir</button>
      </div>
      {tab === 'solicitudes' && <Requests />}
      {tab === 'precios' && <Prices />}
      {tab === 'catalogo' && <Flags />}
      {tab === 'ajustes' && <Settings />}
      {tab === 'historial' && <History />}
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'in' | 'up' | 'reset'>('in');
  const [msg, setMsg] = useState<{ t: 'ok' | 'err'; m: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg(null);
    const redirect = `${location.origin}/admin`;
    const r = mode === 'in' ? await sb().auth.signInWithPassword({ email, password })
      : mode === 'up' ? await sb().auth.signUp({ email, password, options: { emailRedirectTo: redirect } })
      : await sb().auth.resetPasswordForEmail(email, { redirectTo: redirect });
    setBusy(false);
    if (r.error) setMsg({ t: 'err', m: r.error.message === 'Invalid login credentials' ? 'Correo o contraseña incorrectos.' : r.error.message });
    else if (mode !== 'in') setMsg({ t: 'ok', m: mode === 'up' ? 'Te enviamos un correo para confirmar la cuenta. Después inicia sesión aquí.' : 'Te enviamos un enlace para restablecer la contraseña.' });
  };
  return (
    <form className="box form" onSubmit={go} style={{ maxWidth: 420 }}>
      <h2 style={{ fontSize: '1.3rem' }}>{mode === 'in' ? 'Iniciar sesión' : mode === 'up' ? 'Crear cuenta de administrador' : 'Restablecer contraseña'}</h2>
      <div className="field"><label htmlFor="ae">Correo</label><input id="ae" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></div>
      {mode !== 'reset' && <div className="field"><label htmlFor="ap">Contraseña</label><input id="ap" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} /></div>}
      {msg && <div className={`alert ${msg.t}`} role="alert">{msg.m}</div>}
      <button className="btn" disabled={busy}>{busy ? 'Un momento…' : mode === 'in' ? 'Entrar' : mode === 'up' ? 'Crear cuenta' : 'Enviar enlace'}</button>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {mode !== 'in' && <button type="button" className="link" style={{ background: 'none', border: 0, cursor: 'pointer' }} onClick={() => setMode('in')}>Ya tengo cuenta</button>}
        {mode !== 'up' && <button type="button" className="link" style={{ background: 'none', border: 0, cursor: 'pointer' }} onClick={() => setMode('up')}>Crear cuenta</button>}
        {mode !== 'reset' && <button type="button" className="link" style={{ background: 'none', border: 0, cursor: 'pointer' }} onClick={() => setMode('reset')}>Olvidé mi contraseña</button>}
      </div>
      <p className="note">Solo los correos dados de alta como administradores pueden ver solicitudes y editar precios.</p>
    </form>
  );
}

function Requests() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [kind, setKind] = useState<'todas' | 'cotizacion' | 'pedido'>('todas');
  const [open, setOpen] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const load = async () => {
    const { data, error } = await sb().from('requests').select('*').order('created_at', { ascending: false }).limit(500);
    if (error) setErr(error.message); else setRows(data);
  };
  useEffect(() => { load(); }, []);
  const list = (rows || []).filter((r) => kind === 'todas' || r.kind === kind);
  const update = async (r: any, patch: any) => {
    const { error } = await sb().from('requests').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', r.id);
    if (error) { setErr(error.message); return; }
    await audit('solicitud', { folio: r.folio, ...patch }); load();
  };
  const csv = () => {
    const head = ['folio', 'tipo', 'estado', 'fecha', 'nombre', 'clinica', 'correo', 'telefono', 'ciudad', 'estado_mx', 'articulos', 'total_mxn', 'comentarios'];
    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = list.map((r) => [r.folio, r.kind, r.status, r.created_at, r.customer.name, r.customer.clinic, r.customer.email, r.customer.phone, r.customer.city, r.customer.state,
      r.items.map((i: any) => `${i.qty} x ${i.label}${i.detail ? ` (${i.detail})` : ''}`).join(' | '), r.total_mxn, r.customer.comments].map(esc).join(','));
    const blob = new Blob(['\ufeff' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `dsn-solicitudes-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };
  return (
    <section style={{ display: 'grid', gap: 12 }}>
      <div className="toolbar">
        <div className="seg">{(['todas', 'cotizacion', 'pedido'] as const).map((k) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>{k === 'todas' ? 'Todas' : k === 'cotizacion' ? 'Cotizaciones' : 'Pedidos'}</button>)}</div>
        <span style={{ flex: 1 }} />
        <button className="btn btn-ghost btn-sm" onClick={load}>Actualizar</button>
        <button className="btn btn-sm" onClick={csv} disabled={!list.length}><Icon name="download" />Exportar CSV</button>
      </div>
      {err && <div className="alert err">{err}</div>}
      {!rows ? <div className="skel" style={{ height: 200 }} /> : !list.length ? <p className="note">Aún no hay solicitudes.</p> : (
        <div className="table-scroll"><table className="grid-table">
          <thead><tr><th>Folio</th><th>Fecha</th><th>Cliente</th><th>Artículos</th><th>Total</th><th>Estado</th></tr></thead>
          <tbody>{list.map((r) => (
            <Fragment key={r.id}>
              <tr>
                <th scope="row"><button className="link" style={{ background: 'none', border: 0, cursor: 'pointer', padding: 0 }} onClick={() => setOpen(open === r.id ? null : r.id)}>{r.folio}</button></th>
                <td className="num">{new Date(r.created_at).toLocaleString('es-MX')}</td>
                <td>{r.customer.name}{r.customer.clinic ? <><br /><span className="note">{r.customer.clinic}</span></> : null}</td>
                <td className="num">{r.items.reduce((s: number, i: any) => s + i.qty, 0)}</td>
                <td className="num">{r.total_mxn != null ? money(Number(r.total_mxn)) : '—'}</td>
                <td><select value={r.status} onChange={(e) => update(r, { status: e.target.value })} aria-label={`Estado de ${r.folio}`}>{STATUSES[r.kind as 'pedido'].map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}</select></td>
              </tr>
              {open === r.id && (
                <tr><td colSpan={6} style={{ background: 'var(--porcelain)' }}>
                  <div className="two">
                    <div><b>Contacto</b><p className="note">{[r.customer.email, r.customer.phone, r.customer.specialty, [r.customer.city, r.customer.state].filter(Boolean).join(', ')].filter(Boolean).join(' · ')}</p>
                      {r.customer.address && <p className="note">Envío: {r.customer.address}, CP {r.customer.zip}{r.customer.rfc ? ` · RFC ${r.customer.rfc}` : ''}</p>}
                      {r.customer.comments && <p style={{ marginTop: 8 }}>{r.customer.comments}</p>}
                      {r.payment?.status && <p className="note">Pago: {r.payment.status} {r.payment.id ? `· ${r.payment.id}` : ''}</p>}
                    </div>
                    <div><b>Artículos</b><ul className="bul">{r.items.map((i: any, k: number) => <li key={k}>{i.qty} × {i.label}{i.detail ? ` (${i.detail})` : ''}{i.unitPrice != null ? ` · ${money(Number(i.unitPrice))}` : ''}</li>)}</ul>
                      <div className="field" style={{ marginTop: 10 }}><label>Notas internas</label><textarea defaultValue={r.notes || ''} onBlur={(e) => e.target.value !== (r.notes || '') && update(r, { notes: e.target.value })} /></div>
                    </div>
                  </div>
                </td></tr>
              )}
            </Fragment>
          ))}</tbody>
        </table></div>
      )}
    </section>
  );
}

type PriceKey = { key: string; label: string; group: string };
function priceKeys(): PriceKey[] {
  const out: PriceKey[] = [];
  for (const p of liteProducts) {
    if (p.files) { for (const f of p.files) out.push({ key: `${p.id}:${f.line}:${f.code}`, label: f.label, group: `${p.name} · ${f.lineName} · ${f.code}` }); }
    if (p.groups) { for (const g of p.groups) for (const c of g.codes) out.push({ key: `${p.id}:${c}`, label: `Punta ${c}`, group: `${p.name} · ${g.name}` }); continue; }
    if (p.presentations) { for (const pr of p.presentations) out.push({ key: `${p.id}:${pr.id}`, label: `${p.aliases[1]} ${pr.name}`, group: p.name }); continue; }
    out.push({ key: p.id, label: p.variants.length ? `${p.name} (sin elegir ${p.variantsLabel?.toLowerCase() || 'variante'})` : p.name, group: p.name });
    for (const v of p.variants) out.push({ key: `${p.id}:${v.id}`, label: v.name, group: p.name });
  }
  return out;
}

function Prices() {
  const keys = useMemo(priceKeys, []);
  const [rows, setRows] = useState<Record<string, { price_mxn: number | null; available: boolean }>>({});
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => { sb().from('prices').select('*').then(({ data }) => setRows(Object.fromEntries((data || []).map((r: any) => [r.ref_key, r])))); }, []);
  const save = async (k: PriceKey) => {
    const raw = draft[k.key];
    const price = raw === undefined ? rows[k.key]?.price_mxn ?? null : raw.trim() === '' ? null : Number(raw.replace(/[,$\s]/g, ''));
    if (price != null && (!isFinite(price) || price < 0)) { setMsg(`Precio inválido para ${k.label}`); return; }
    const available = rows[k.key]?.available ?? true;
    const { error } = await sb().from('prices').upsert({ ref_key: k.key, price_mxn: price, available, updated_at: new Date().toISOString() });
    if (error) { setMsg(error.message); return; }
    setRows((r) => ({ ...r, [k.key]: { price_mxn: price, available } })); setDraft((d) => { const n = { ...d }; delete n[k.key]; return n; });
    await audit('precio', { key: k.key, price }); setMsg(`Guardado: ${k.label}`);
  };
  const toggle = async (k: PriceKey) => {
    const available = !(rows[k.key]?.available ?? true);
    const { error } = await sb().from('prices').upsert({ ref_key: k.key, price_mxn: rows[k.key]?.price_mxn ?? null, available, updated_at: new Date().toISOString() });
    if (!error) { setRows((r) => ({ ...r, [k.key]: { price_mxn: r[k.key]?.price_mxn ?? null, available } })); await audit('disponibilidad', { key: k.key, available }); }
  };
  const list = keys.filter((k) => !q || norm(k.label + k.group).includes(norm(q)));
  return (
    <section style={{ display: 'grid', gap: 12 }}>
      <p className="note">Precio en MXN por pieza o caja. Déjalo vacío para que el artículo quede solo bajo cotización. Los artículos con precio y disponibles se pueden comprar en línea.</p>
      <div className="toolbar"><label className="q"><Icon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar artículo" aria-label="Buscar artículo" /></label></div>
      {msg && <div className="alert info" role="status">{msg}</div>}
      <div className="table-scroll"><table className="grid-table">
        <thead><tr><th>Artículo</th><th>Familia</th><th>Precio MXN</th><th>Disponible</th><th></th></tr></thead>
        <tbody>{list.map((k) => (
          <tr key={k.key}>
            <th scope="row">{k.label}</th><td className="note">{k.group}</td>
            <td><input inputMode="decimal" style={{ width: 130, padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 8 }} aria-label={`Precio de ${k.label}`}
              value={draft[k.key] ?? (rows[k.key]?.price_mxn ?? '')} onChange={(e) => setDraft((d) => ({ ...d, [k.key]: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && save(k)} /></td>
            <td><input type="checkbox" checked={rows[k.key]?.available ?? true} onChange={() => toggle(k)} aria-label={`Disponible: ${k.label}`} /></td>
            <td><button className="btn btn-sm btn-ghost" onClick={() => save(k)} disabled={draft[k.key] === undefined}>Guardar</button></td>
          </tr>
        ))}</tbody>
      </table></div>
    </section>
  );
}

function Flags() {
  const [rows, setRows] = useState<Record<string, any>>({});
  useEffect(() => { sb().from('product_flags').select('*').then(({ data }) => setRows(Object.fromEntries((data || []).map((r: any) => [r.product_id, r])))); }, []);
  const set = async (id: string, patch: any) => {
    const cur = rows[id] || { product_id: id, featured: null, archived: false, editorial_status: 'publicado' };
    const next = { ...cur, ...patch, updated_at: new Date().toISOString() };
    const { error } = await sb().from('product_flags').upsert(next);
    if (!error) { setRows((r) => ({ ...r, [id]: next })); await audit('catalogo', { id, ...patch }); }
  };
  return (
    <section style={{ display: 'grid', gap: 12 }}>
      <p className="note">Destacados aparecen en la portada. Archivar oculta el modelo del catálogo y del buscador (su página sigue disponible por enlace directo). Las especificaciones se editan en los archivos de datos del proyecto y se publican con un nuevo despliegue, para conservar la trazabilidad con el catálogo.</p>
      <div className="table-scroll"><table className="grid-table">
        <thead><tr><th>Modelo</th><th>Destacado</th><th>Archivado</th><th>Estado editorial</th></tr></thead>
        <tbody>{liteProducts.map((p) => (
          <tr key={p.id}><th scope="row">{p.name}</th>
            <td><select value={rows[p.id]?.featured == null ? '' : String(rows[p.id].featured)} onChange={(e) => set(p.id, { featured: e.target.value === '' ? null : e.target.value === 'true' })}><option value="">Según catálogo</option><option value="true">Sí</option><option value="false">No</option></select></td>
            <td><input type="checkbox" checked={!!rows[p.id]?.archived} onChange={(e) => set(p.id, { archived: e.target.checked })} aria-label={`Archivar ${p.name}`} /></td>
            <td><select value={rows[p.id]?.editorial_status || 'publicado'} onChange={(e) => set(p.id, { editorial_status: e.target.value })}><option value="publicado">Publicado</option><option value="en_revision">En revisión</option><option value="borrador">Borrador</option></select></td>
          </tr>
        ))}</tbody>
      </table></div>
    </section>
  );
}

function Settings() {
  const [v, setV] = useState<any>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { sb().from('settings').select('value').eq('key', 'public').maybeSingle().then(({ data }) => setV(data?.value || {})); }, []);
  if (!v) return <div className="skel" style={{ height: 300 }} />;
  const f = (k: string, label: string, hint?: string) => (
    <div className="field"><label htmlFor={`s-${k}`}>{label}</label><input id={`s-${k}`} value={v[k] || ''} onChange={(e) => setV({ ...v, [k]: e.target.value || null })} />{hint && <span className="note">{hint}</span>}</div>
  );
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (v.whatsapp && !/^\+?\d{10,15}$/.test(String(v.whatsapp).replace(/[\s-]/g, ''))) { setMsg('El WhatsApp debe tener lada y número, por ejemplo 52 81 1234 5678.'); return; }
    const { error } = await sb().from('settings').upsert({ key: 'public', value: v, updated_at: new Date().toISOString() });
    setMsg(error ? error.message : 'Guardado. El sitio lo muestra en menos de un minuto.');
    if (!error) await audit('ajustes', v);
  };
  return (
    <form className="box form" onSubmit={save} style={{ maxWidth: 720 }}>
      <p className="note">Solo se muestra en el sitio lo que llenes aquí. Un campo vacío oculta ese canal.</p>
      <div className="grid2">{f('whatsapp', 'WhatsApp', 'Con lada de país: 52 y 10 dígitos')}{f('phone', 'Teléfono')}</div>
      <div className="grid2">{f('email', 'Correo de ventas')}{f('city', 'Ciudad')}</div>
      {f('address', 'Dirección')}{f('hours', 'Horario de atención')}
      <label className="check"><input type="checkbox" checked={!!v.pricesIncludeVat} onChange={(e) => setV({ ...v, pricesIncludeVat: e.target.checked })} />Los precios capturados incluyen IVA</label>
      <label className="check"><input type="checkbox" checked={!!v.showVitesa} onChange={(e) => setV({ ...v, showVitesa: e.target.checked })} />Mostrar la atribución a Vitesa Dental Supplier en el pie de página</label>
      {msg && <div className="alert info" role="status">{msg}</div>}
      <button className="btn">Guardar</button>
    </form>
  );
}

function History() {
  const [rows, setRows] = useState<any[] | null>(null);
  useEffect(() => { sb().from('audit_log').select('*').order('created_at', { ascending: false }).limit(200).then(({ data }) => setRows(data || [])); }, []);
  if (!rows) return <div className="skel" style={{ height: 200 }} />;
  return (
    <div className="table-scroll"><table className="grid-table"><thead><tr><th>Fecha</th><th>Quién</th><th>Acción</th><th>Detalle</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.id}><td className="num">{new Date(r.created_at).toLocaleString('es-MX')}</td><td>{r.actor}</td><td>{r.action}</td><td><code style={{ fontSize: '0.8rem' }}>{JSON.stringify(r.detail).slice(0, 160)}</code></td></tr>)}</tbody></table></div>
  );
}
