import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { Explorer } from '@/components/Explorer';
import { explorerItems, explorerCats } from '@/lib/explorer';
import { products, refs } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Catálogo de equipos EIGHTEETH',
  description: 'Busca y filtra los equipos, instrumentos, accesorios y consumibles del Catálogo EIGHTEETH 2026. Compara, guarda favoritos y cotiza.',
  alternates: { canonical: '/productos' },
};

export default function Catalogo() {
  return (
    <div className="wrap">
      <div className="cat-hero">
        <nav className="crumbs" aria-label="Migas de pan"><Link href="/">Inicio</Link><span aria-hidden="true">/</span><span>Productos</span></nav>
        <h1>Todo el catálogo</h1>
        <p>{products.length} fichas de modelo y {refs.filter((r) => r.type !== 'producto').length} referencias (variantes, puntas, limas y presentaciones) del Catálogo EIGHTEETH 2026. Filtra por sección, especialidad o tecnología.</p>
      </div>
      <Suspense fallback={<div className="cards">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skel" style={{ height: 380, borderRadius: 22 }} />)}</div>}>
        <Explorer items={explorerItems()} cats={explorerCats()} />
      </Suspense>
      <div style={{ height: 80 }} />
    </div>
  );
}
