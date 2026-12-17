import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Viewer, type PageInfo } from './Viewer';
import { products, categories, productHref } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Catálogo y descargas', description: 'Consulta el Catálogo EIGHTEETH 2026 página por página, descarga el PDF original y los resúmenes técnicos de cada equipo.', alternates: { canonical: '/descargas' } };

export default function Page() {
  const pages: PageInfo[] = Array.from({ length: 61 }, (_, i) => {
    const n = i + 1;
    const pre: Record<number, string> = { 1: 'Cubierta y contracubierta', 2: 'Índice', 3: 'Fotografía de la gama' };
    const ps = products.filter((p) => p.pdf.includes(n));
    return { n, title: pre[n] || ps.map((p) => p.family && ps.length === 1 ? p.name : p.name).join(' · ') || `Página ${n}`, folios: ps[0]?.folios, products: ps.map((p) => ({ id: p.id, name: p.name, href: productHref(p) })) };
  });
  const index = categories.map((c) => ({ name: `${c.n} · ${c.name}`, items: products.filter((p) => p.category === c.slug).map((p) => ({ id: p.id, name: p.name, page: p.pdf[0], href: productHref(p) })) }));
  return (
    <div className="wrap" style={{ paddingBottom: 96 }}>
      <div className="cat-hero">
        <h1>Catálogo y descargas</h1>
        <p>El Catálogo EIGHTEETH 2026 tiene 61 páginas: cubierta, índice, gama y 58 pliegos de producto con dos páginas impresas cada uno. La numeración impresa salta de 74 a 83 y de 92 a 97, tal como en el original.</p>
      </div>
      <Suspense fallback={<div className="skel" style={{ height: 600 }} />}><Viewer pages={pages} index={index} /></Suspense>
      <section style={{ marginTop: 64 }} aria-labelledby="fichas">
        <h2 id="fichas" style={{ fontSize: '1.6rem', marginBottom: 6 }}>Resúmenes técnicos</h2>
        <p className="note" style={{ marginBottom: 16 }}>Fichas generadas por DSN a partir del catálogo, listas para imprimir o guardar como PDF. No sustituyen el manual del fabricante; pide el manual de usuario al cotizar.</p>
        <div className="table-scroll"><table className="grid-table"><thead><tr><th scope="col">Equipo</th><th scope="col">Sección</th><th scope="col">Páginas</th><th scope="col">Documento</th></tr></thead>
          <tbody>{products.map((p) => <tr key={p.id}><th scope="row"><a className="link" href={productHref(p)}>{p.name}</a></th><td>{categories.find((c) => c.slug === p.category)!.short}</td><td className="num">{p.pdf.join(', ')}</td><td><a className="link" href={`${productHref(p)}/ficha`}>Resumen técnico del catálogo</a></td></tr>)}</tbody></table></div>
      </section>
    </div>
  );
}
