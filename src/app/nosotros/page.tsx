import type { Metadata } from 'next';
import Link from 'next/link';
import { categories, products } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Nosotros', description: 'DSN Dental Supply Norte, distribuidor autorizado EIGHTEETH de equipos e insumos dentales.', alternates: { canonical: '/nosotros' } };

export default function Page() {
  return (
    <div className="wrap two" style={{ padding: '48px var(--gutter) 96px', alignItems: 'center' }}>
      <div style={{ display: 'grid', gap: 18 }}>
        <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)' }}>DSN Dental Supply Norte</h1>
        <p style={{ fontSize: '1.15rem', color: 'var(--muted)', maxWidth: '50ch' }}>Distribuidor de equipos e insumos dentales y distribuidor autorizado de la marca EIGHTEETH.</p>
        <p style={{ maxWidth: '60ch' }}>En este sitio encuentras la gama completa del Catálogo EIGHTEETH 2026: {products.length} fichas de modelo en {categories.length} especialidades, desde localizadores de ápice y endomotores hasta escáneres intraorales, rayos X portátiles, óptica, implantes, esterilización y tomografía dental. Puedes compararlos, pedir una cotización o comprar en línea los artículos con precio publicado.</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="btn" href="/productos">Ver el catálogo</Link>
          <Link className="btn btn-ghost" href="/contacto">Contacto</Link>
        </div>
      </div>
      <img src="/images/brand/dsn-logo.png" alt="Logotipo de DSN Dental Supply Norte" width={456} height={534} style={{ maxWidth: 360, justifySelf: 'center' }} />
    </div>
  );
}
