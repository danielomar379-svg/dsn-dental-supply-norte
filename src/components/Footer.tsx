'use client';
import Link from 'next/link';
import { useApp } from './AppState';
import { Icon } from './Icon';

export const waLink = (num: string, text: string) => `https://wa.me/${num.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

export function Footer({ cats }: { cats: { slug: string; name: string }[] }) {
  const { pub } = useApp();
  const s = pub?.settings;
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <img src="/images/brand/dsn-logo-white.png" alt="DSN Dental Supply Norte" width={120} height={141} style={{ width: 120, height: 'auto', marginBottom: 16 }} />
            <p style={{ maxWidth: '34ch', fontSize: '0.92rem' }}>Distribuidor autorizado EIGHTEETH. Equipos e insumos dentales para consultorios y clínicas en México.</p>
          </div>
          <div>
            <h3>Catálogo</h3>
            {cats.map((c) => <Link key={c.slug} href={`/productos/${c.slug}`}>{c.name}</Link>)}
          </div>
          <div>
            <h3>Herramientas</h3>
            <Link href="/productos">Buscar referencia</Link>
            <Link href="/comparar">Comparar equipos</Link>
            <Link href="/descargas">Catálogo y fichas</Link>
            <Link href="/cotizacion">Mi cotización</Link>
            <Link href="/tecnologia">Tecnología</Link>
          </div>
          <div>
            <h3>DSN</h3>
            <Link href="/nosotros">Nosotros</Link>
            <Link href="/soporte">Soporte</Link>
            <Link href="/contacto">Contacto</Link>
            {s?.whatsapp && <a href={waLink(s.whatsapp, 'Hola DSN, quiero información sobre equipos EIGHTEETH.')} target="_blank" rel="noopener">WhatsApp</a>}
            {s?.phone && <a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a>}
            {s?.email && <a href={`mailto:${s.email}`}>{s.email}</a>}
            {s?.city && <span style={{ display: 'block', padding: '4px 0', fontSize: '0.92rem' }}>{s.city}</span>}
          </div>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} DSN Dental Supply Norte. EIGHTEETH y los nombres de producto son marcas de sus respectivos titulares.</span>
          <span>Información técnica tomada del Catálogo EIGHTEETH 2026{s?.showVitesa ? ' (Vitesa Dental Supplier)' : ''}. <Link href="/privacidad" style={{ display: 'inline' }}>Aviso de privacidad</Link></span>
        </div>
      </div>
    </footer>
  );
}

export function FloatingActions() {
  const { pub, cart } = useApp();
  const wa = pub?.settings.whatsapp;
  if (!wa && !cart.length) return null;
  return (
    <div className="fab no-print">
      {wa ? <a className="btn wa" href={waLink(wa, 'Hola DSN, quiero información sobre equipos EIGHTEETH.')} target="_blank" rel="noopener" aria-label="Escribir por WhatsApp"><Icon name="whatsapp" /><span className="hide-sm">WhatsApp</span></a> : null}
    </div>
  );
}
