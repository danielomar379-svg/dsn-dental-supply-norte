'use client';
import Link from 'next/link';
import { useApp } from './AppState';
import { Icon } from './Icon';
import { waLink } from './Footer';

export function ContactChannels({ topic = 'información sobre equipos EIGHTEETH' }: { topic?: string }) {
  const { pub, pubError } = useApp();
  const s = pub?.settings;
  if (!pub && !pubError) return <div className="skel" style={{ height: 120 }} />;
  const any = s && (s.whatsapp || s.phone || s.email);
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      {s?.whatsapp && <a className="btn wa" href={waLink(s.whatsapp, `Hola DSN, quiero ${topic}.`)} target="_blank" rel="noopener"><Icon name="whatsapp" />WhatsApp</a>}
      {s?.phone && <a className="btn btn-ghost" href={`tel:${s.phone.replace(/\s/g, '')}`}><Icon name="phone" />{s.phone}</a>}
      {s?.email && <a className="btn btn-ghost" href={`mailto:${s.email}?subject=${encodeURIComponent('Consulta desde el sitio')}`}><Icon name="mail" />{s.email}</a>}
      {(s?.address || s?.city) && <p className="note">{[s.address, s.city].filter(Boolean).join(', ')}</p>}
      {s?.hours && <p className="note">Horario: {s.hours}</p>}
      {!any && <p className="note">Usa el formulario de cotización: tu mensaje llega directo a DSN con folio de seguimiento.</p>}
      <Link className="btn" href="/cotizacion"><Icon name="cart" />Escribir desde Mi cotización</Link>
    </div>
  );
}
