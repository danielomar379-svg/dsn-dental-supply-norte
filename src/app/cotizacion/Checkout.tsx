'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '@/components/AppState';
import { Icon } from '@/components/Icon';
import { waLink } from '@/components/Footer';
import { describe, lineKey, money } from '@/lib/cart';

const ESTADOS = ['Aguascalientes','Baja California','Baja California Sur','Campeche','Chiapas','Chihuahua','Ciudad de México','Coahuila','Colima','Durango','Estado de México','Guanajuato','Guerrero','Hidalgo','Jalisco','Michoacán','Morelos','Nayarit','Nuevo León','Oaxaca','Puebla','Querétaro','Quintana Roo','San Luis Potosí','Sinaloa','Sonora','Tabasco','Tamaulipas','Tlaxcala','Veracruz','Yucatán','Zacatecas'];
const ESPECIALIDADES = ['Odontología general','Endodoncia','Periodoncia','Implantología','Cirugía maxilofacial','Ortodoncia','Prostodoncia','Odontopediatría','Radiología','Laboratorio dental','Distribución','Otra'];
const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`);

export function Checkout() {
  const { cart, setQty, remove, clear, priceOf, pub, pubError } = useApp();
  const router = useRouter();
  const [mode, setMode] = useState<'cotizacion' | 'compra'>('cotizacion');
  useEffect(() => { if (new URLSearchParams(location.search).get('modo') === 'compra') setMode('compra'); }, []);
  const [f, setF] = useState<Record<string, any>>({ country: 'México' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const idem = useRef<string>('');
  const errRef = useRef<HTMLDivElement>(null);

  useEffect(() => { try { const s = sessionStorage.getItem('dsn.form'); if (s) setF((x) => ({ ...x, ...JSON.parse(s) })); } catch {} }, []);
  useEffect(() => { try { const { consent, ...rest } = f; sessionStorage.setItem('dsn.form', JSON.stringify(rest)); } catch {} }, [f]);
  // a new attempt key whenever what would be sent changes; retries of the same content reuse it (no duplicates)
  const signature = JSON.stringify([mode, cart, f]);
  useEffect(() => { idem.current = newKey(); }, [signature]);

  const lines = cart.map((l) => ({ l, d: describe(l)!, price: priceOf(l) })).filter((x) => x.d);
  const allPriced = lines.length > 0 && lines.every((x) => x.price != null);
  const total = lines.reduce((s, x) => s + (x.price || 0) * x.l.qty, 0);
  const canBuy = allPriced;
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const v = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setF((x) => ({ ...x, [k]: v })); setErrors((x) => ({ ...x, [k]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!f.name?.trim()) e.name = 'Escribe tu nombre.';
    if (f.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) e.email = 'Revisa el formato del correo.';
    if (mode === 'cotizacion' && !f.email?.trim() && !f.phone?.trim()) e.phone = 'Deja un correo o un teléfono.';
    if (mode === 'compra') {
      if (!f.email?.trim()) e.email = 'Necesitamos un correo para el pedido.';
      if (!f.phone?.trim()) e.phone = 'Necesitamos un teléfono para la entrega.';
      if (!f.address?.trim()) e.address = 'Escribe la calle, número y colonia.';
      if (!/^\d{5}$/.test(f.zip || '')) e.zip = 'El código postal tiene 5 dígitos.';
      if (!f.city?.trim()) e.city = 'Escribe la ciudad.';
      if (!f.state) e.state = 'Elige el estado.';
      if (f.rfc && !/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/i.test(f.rfc)) e.rfc = 'Revisa el RFC (12 o 13 caracteres).';
    }
    if (f.phone && !/^[\d\s+()-]{8,20}$/.test(f.phone)) e.phone = 'Revisa el teléfono (10 dígitos).';
    if (!f.consent) e.consent = 'Necesitamos tu autorización para contactarte.';
    setErrors(e);
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (status === 'sending') return;
    const e = validate();
    if (Object.keys(e).length) { setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 0); return; }
    setStatus('sending'); setMsg('');
    try {
      const res = await fetch('/api/requests', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: mode === 'compra' ? 'pedido' : 'cotizacion', idempotencyKey: idem.current, items: cart, customer: { ...f, consent: !!f.consent } }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || 'No pudimos enviar la solicitud.');
      // the selection is only cleared once the server confirms; a failed send keeps everything
      const summary = { folio: j.folio, k: j.accessKey };
      try { sessionStorage.setItem(`dsn.req.${j.folio}`, JSON.stringify(summary)); } catch {}
      clear();
      if (j.payUrl) { window.location.href = j.payUrl; return; }
      router.push(`/${mode === 'compra' ? 'pedido' : 'solicitud'}/${j.folio}?k=${j.accessKey}`);
    } catch (err: any) {
      setStatus('error'); setMsg(err?.message === 'Failed to fetch' ? 'Sin conexión. Tu selección sigue guardada; inténtalo de nuevo.' : err?.message || 'Error');
      setTimeout(() => errRef.current?.focus(), 0);
    }
  };

  const wa = pub?.settings.whatsapp;
  const waText = useMemo(() => `Hola DSN, quiero cotizar:\n${lines.map((x) => `• ${x.l.qty} × ${x.d.label}${x.d.detail ? ` (${x.d.detail})` : ''}`).join('\n')}${f.name ? `\nNombre: ${f.name}` : ''}${f.clinic ? `\nClínica: ${f.clinic}` : ''}${f.city ? `\nCiudad: ${f.city}` : ''}`, [lines, f.name, f.clinic, f.city]);

  if (!cart.length) return (
    <div className="box" style={{ display: 'grid', gap: 12, justifyItems: 'start', maxWidth: 620 }}>
      <h2 style={{ fontSize: '1.4rem' }}>Tu selección está vacía</h2>
      <p className="note">Agrega equipos, variantes, puntas o consumibles desde el catálogo. Tu selección se guarda en este navegador.</p>
      <Link href="/productos" className="btn">Explorar el catálogo <Icon name="arrow" /></Link>
    </div>
  );

  const field = (k: string, label: string, opt = false, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field">
      <label htmlFor={`f-${k}`}>{label}{opt ? <i> (opcional)</i> : null}</label>
      <input id={`f-${k}`} value={f[k] || ''} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} {...props} />
      {errors[k] && <span className="err" id={`e-${k}`}>{errors[k]}</span>}
    </div>
  );

  return (
    <div className="cart">
      <section aria-labelledby="sel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
          <h2 id="sel" style={{ fontSize: '1.4rem' }}>Tu selección <span className="note num">({lines.reduce((s, x) => s + x.l.qty, 0)} piezas)</span></h2>
          <button className="btn btn-ghost btn-sm" onClick={() => { if (confirm('¿Vaciar toda la selección?')) clear(); }}><Icon name="trash" />Vaciar</button>
        </div>
        <div>
          {lines.map(({ l, d, price }) => {
            const key = lineKey(l);
            return (
              <div className="line" key={key}>
                <Link href={d.href} className="ph"><img src={d.img} alt="" width={72} height={72} loading="lazy" /></Link>
                <div>
                  <Link href={d.href} style={{ textDecoration: 'none' }}><b>{d.label}</b></Link>
                  {d.detail && <small>{d.detail}</small>}
                  <small>{price != null ? <span className="num">{money(price)} c/u</span> : 'Precio bajo cotización'}</small>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <div className="qty">
                    <button onClick={() => setQty(key, l.qty - 1)} aria-label={`Menos ${d.label}`}><Icon name="minus" size={16} /></button>
                    <input value={l.qty} inputMode="numeric" aria-label={`Cantidad de ${d.label}`} onChange={(e) => setQty(key, parseInt(e.target.value) || 1)} />
                    <button onClick={() => setQty(key, l.qty + 1)} aria-label={`Más ${d.label}`}><Icon name="plus" size={16} /></button>
                  </div>
                  <button className="btn btn-ghost btn-icon" onClick={() => remove(key)} aria-label={`Quitar ${d.label}`}><Icon name="trash" /></button>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }} className="no-print">
          <Link href="/productos" className="btn btn-ghost btn-sm"><Icon name="plus" />Agregar más</Link>
          <button className="btn btn-ghost btn-sm" onClick={() => window.print()}><Icon name="print" />Descargar resumen</button>
          {wa && <a className="btn btn-ghost btn-sm" href={waLink(wa, waText)} target="_blank" rel="noopener"><Icon name="whatsapp" />Enviar por WhatsApp</a>}
        </div>
        <p className="print-only" style={{ marginTop: 16 }}>Resumen generado el {new Date().toLocaleString('es-MX')} · DSN Dental Supply Norte, distribuidor autorizado EIGHTEETH.</p>
      </section>

      <aside className="side no-print" aria-label="Enviar solicitud">
        <div className="tabs" role="tablist" aria-label="Qué quieres hacer">
          <button role="tab" aria-selected={mode === 'cotizacion'} onClick={() => setMode('cotizacion')}>Solicitar cotización</button>
          <button role="tab" aria-selected={mode === 'compra'} onClick={() => setMode('compra')}>Comprar en línea</button>
        </div>

        {mode === 'compra' && !canBuy && (
          <div className="alert info">
            {pubError ? 'No pudimos consultar los precios en este momento. Puedes enviar una cotización.' :
              <>La compra en línea está disponible para artículos con precio publicado. {lines.filter((x) => x.price == null).length} de {lines.length} renglones están bajo cotización. Envía una cotización y DSN te responde con precio y forma de pago.</>}
            <div style={{ marginTop: 10 }}><button className="btn btn-sm" onClick={() => setMode('cotizacion')}>Cambiar a cotización</button></div>
          </div>
        )}
        {mode === 'compra' && canBuy && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><span>Total</span><span className="price-big num">{money(total)}</span></div>
            <p className="note">MXN{pub?.settings.pricesIncludeVat ? ', IVA incluido' : ', más IVA'}. El envío se confirma con DSN según tu código postal.</p>
            {!pub?.payments && <p className="alert warn" style={{ marginTop: 10 }}>El pago con tarjeta aún no está conectado. Tu pedido se registra con folio y DSN te envía las instrucciones de pago.</p>}
          </div>
        )}

        {(mode === 'cotizacion' || canBuy) && (
          <form className="form" onSubmit={submit} noValidate>
            {field('name', 'Nombre completo', false, { autoComplete: 'name', required: true })}
            {field('clinic', 'Clínica o empresa', true, { autoComplete: 'organization' })}
            <div className="field">
              <label htmlFor="f-specialty">Especialidad <i>(opcional)</i></label>
              <select id="f-specialty" value={f.specialty || ''} onChange={set('specialty')}><option value="">Selecciona</option>{ESPECIALIDADES.map((x) => <option key={x}>{x}</option>)}</select>
            </div>
            <div className="grid2">
              {field('email', 'Correo electrónico', mode === 'cotizacion', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
              {field('phone', 'Teléfono', mode === 'cotizacion', { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
            </div>
            {mode === 'cotizacion' && <p className="note" style={{ marginTop: -6 }}>Con uno de los dos basta para responderte.</p>}
            {mode === 'compra' && <>
              {field('address', 'Calle, número y colonia', false, { autoComplete: 'street-address' })}
              <div className="grid2">{field('zip', 'Código postal', false, { autoComplete: 'postal-code', inputMode: 'numeric', maxLength: 5 })}{field('city', 'Ciudad', false, { autoComplete: 'address-level2' })}</div>
            </>}
            <div className="grid2">
              {mode === 'cotizacion' && field('city', 'Ciudad', true, { autoComplete: 'address-level2' })}
              <div className="field">
                <label htmlFor="f-state">Estado{mode === 'cotizacion' ? <i> (opcional)</i> : null}</label>
                <select id="f-state" value={f.state || ''} onChange={set('state')} aria-invalid={!!errors.state}><option value="">Selecciona</option>{ESTADOS.map((x) => <option key={x}>{x}</option>)}</select>
                {errors.state && <span className="err">{errors.state}</span>}
              </div>
              {mode === 'compra' && field('rfc', 'RFC para factura', true, { autoComplete: 'off', maxLength: 13, style: { textTransform: 'uppercase' } })}
            </div>
            <div className="field">
              <label htmlFor="f-comments">Comentarios <i>(opcional)</i></label>
              <textarea id="f-comments" value={f.comments || ''} onChange={set('comments')} maxLength={2000} placeholder="Tiempo de entrega, configuración, dudas técnicas… No incluyas datos de pacientes." />
            </div>
            <label className="check" style={{ alignItems: 'flex-start' }}>
              <input type="checkbox" checked={!!f.consent} onChange={set('consent')} aria-invalid={!!errors.consent} style={{ marginTop: 3 }} />
              <span>Autorizo a DSN Dental Supply Norte a usar estos datos para responder mi {mode === 'compra' ? 'pedido' : 'solicitud'}, según el <Link href="/privacidad" className="link" target="_blank">aviso de privacidad</Link>.</span>
            </label>
            {errors.consent && <span className="err" style={{ color: 'var(--danger)', fontSize: '0.82rem' }}>{errors.consent}</span>}
            {status === 'error' && <div className="alert err" role="alert" tabIndex={-1} ref={errRef}>{msg}</div>}
            <button className="btn" type="submit" disabled={status === 'sending'} aria-busy={status === 'sending'}>
              {status === 'sending' ? 'Enviando…' : mode === 'compra' ? <><Icon name="lock" />{pub?.payments ? 'Pagar con Mercado Pago' : 'Registrar pedido'}</> : <><Icon name="arrow" />Enviar solicitud de cotización</>}
            </button>
            <p className="note">Recibirás un folio. No compartas datos de pacientes en este formulario.</p>
          </form>
        )}
      </aside>
    </div>
  );
}
