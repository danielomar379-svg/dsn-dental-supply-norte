'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { useApp } from './AppState';
import { waLink } from './Footer';
import { money } from '@/lib/cart';

const STATUS: Record<string, string> = { nueva: 'Recibida', en_proceso: 'En proceso', cotizada: 'Cotizada', cerrada: 'Cerrada', pendiente_pago: 'Pendiente de pago', pagado: 'Pagado', pago_rechazado: 'Pago rechazado', cancelado: 'Cancelado', enviado: 'Enviado', entregado: 'Entregado' };

export function RequestStatus({ folio, k }: { folio: string; k: string }) {
  const { pub } = useApp();
  const [r, setR] = useState<any>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let alive = true; let tries = 0;
    const load = () => fetch(`/api/requests/${folio}?k=${k}`).then((x) => (x.ok ? x.json() : Promise.reject())).then((j) => {
      if (!alive) return; setR(j);
      // after returning from the payment page, the webhook may take a few seconds
      if (j.kind === 'pedido' && j.status === 'pendiente_pago' && pub?.payments && tries++ < 6) setTimeout(load, 4000);
    }).catch(() => alive && setErr(true));
    load();
    return () => { alive = false; };
  }, [folio, k, pub?.payments]);
  if (err) return <div className="alert err">No encontramos esta solicitud. Revisa el enlace o escríbenos con tu folio <b>{folio}</b>.</div>;
  if (!r) return <div className="skel" style={{ height: 320 }} />;
  const wa = pub?.settings.whatsapp;
  const pedido = r.kind === 'pedido';
  return (
    <div className="two" style={{ alignItems: 'start' }}>
      <div style={{ display: 'grid', gap: 16 }}>
        <div className={`alert ${r.status === 'pagado' ? 'ok' : r.status === 'pago_rechazado' ? 'err' : 'info'}`} role="status">
          {pedido ? (r.status === 'pagado' ? 'Pago confirmado. DSN prepara tu pedido y te contacta para el envío.' : r.status === 'pago_rechazado' ? 'El pago fue rechazado. Puedes intentarlo con otro medio o escribirnos.' :
            pub?.payments ? 'Pedido registrado. Si ya pagaste, la confirmación puede tardar unos minutos.' : 'Pedido registrado. DSN te enviará las instrucciones de pago al correo que dejaste.')
            : 'Solicitud recibida. DSN te responderá con precio, disponibilidad y tiempo de entrega.'}
        </div>
        <div className="box">
          <p className="note">Folio</p>
          <p className="num" style={{ fontFamily: 'var(--f-display)', fontSize: '1.8rem', fontWeight: 780, color: 'var(--ink)' }}>{r.folio}</p>
          <p className="note">Estado: <b>{STATUS[r.status] || r.status}</b> · {new Date(r.createdAt).toLocaleString('es-MX')}</p>
          {r.customer?.name && <p className="note">A nombre de {r.customer.name}{r.customer.clinic ? `, ${r.customer.clinic}` : ''}</p>}
        </div>
        <div className="no-print" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn" onClick={() => window.print()}><Icon name="download" />Descargar resumen</button>
          {wa && <a className="btn btn-ghost" target="_blank" rel="noopener" href={waLink(wa, `Hola DSN, mi folio es ${r.folio}.`)}><Icon name="whatsapp" />Dar seguimiento</a>}
          <Link className="btn btn-ghost" href="/productos">Seguir explorando</Link>
        </div>
        <p className="note">Guarda este enlace: con él puedes consultar el estado de tu {pedido ? 'pedido' : 'solicitud'}.</p>
      </div>
      <div className="box">
        <h2 style={{ fontSize: '1.2rem', marginBottom: 8 }}>Artículos</h2>
        <table className="spec"><tbody>
          {r.items.map((it: any, i: number) => (
            <tr key={i}><th scope="row">{it.qty} × {it.label}{it.detail ? <><br /><span className="note">{it.detail}</span></> : null}</th><td className="num">{it.lineTotal != null ? money(Number(it.lineTotal)) : 'Bajo cotización'}</td></tr>
          ))}
          {r.total != null && <tr><th scope="row"><b>Total</b></th><td className="num"><b>{money(Number(r.total))}</b></td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}
