import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { products, getProduct, getCategory, mainImage, productHref, specsFor } from '@/lib/catalog';
import { PrintButton } from '@/components/PrintButton';

export const dynamicParams = false;
export function generateStaticParams() { return products.map((p) => ({ categoria: p.category, modelo: p.slug })); }
type Params = { params: Promise<{ categoria: string; modelo: string }>; searchParams: Promise<{ v?: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProduct((await params).modelo);
  return p ? { title: `Resumen técnico · ${p.name}`, robots: { index: false }, alternates: { canonical: `${productHref(p)}/ficha` } } : {};
}

export default async function Resumen({ params, searchParams }: Params) {
  const { categoria, modelo } = await params;
  const p = getProduct(modelo);
  if (!p || p.category !== categoria) notFound();
  const sv = (await searchParams).v;
  const v = p.variants.find((x) => x.id === sv);
  const m = mainImage(p);
  return (
    <div className="wrap" style={{ maxWidth: 900, padding: '32px var(--gutter) 80px' }}>
      <div className="no-print" style={{ display: 'flex', gap: 10, justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap' }}>
        <Link className="link" href={productHref(p)}>← Volver a la ficha</Link>
        <PrintButton />
      </div>
      <header style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: 24, alignItems: 'center', borderBottom: '2px solid var(--ink)', paddingBottom: 18 }}>
        <div>
          <p className="note">Resumen técnico del catálogo · DSN Dental Supply Norte, distribuidor autorizado EIGHTEETH</p>
          <h1 style={{ fontSize: '2.2rem', marginTop: 6 }}>{p.name}{v ? ` · ${v.name}` : ''}</h1>
          <p style={{ color: 'var(--muted)', marginTop: 6 }}>{p.tagline} · {getCategory(p.category)!.name}</p>
        </div>
        <img src={m.src} alt={p.alt} width={m.w} height={m.h} style={{ borderRadius: 12, maxHeight: 200, objectFit: 'contain', width: '100%' }} />
      </header>
      <p style={{ margin: '18px 0' }}>{p.summary}</p>
      <h2 style={{ fontSize: '1.2rem', margin: '24px 0 8px' }}>Especificaciones</h2>
      <table className="spec"><tbody>{specsFor(p, v?.id).map(([k, val]) => <tr key={k}><th scope="row">{k}</th><td>{val}</td></tr>)}</tbody></table>
      {p.specGroups?.map((g) => (<div key={g.title}><h2 style={{ fontSize: '1.2rem', margin: '24px 0 8px' }}>{g.title}</h2><table className="spec"><tbody>{g.rows.map(([k, val]) => <tr key={k}><th scope="row">{k}</th><td>{val}</td></tr>)}</tbody></table></div>))}
      {p.tables?.map((t) => (<div key={t.title}><h2 style={{ fontSize: '1.2rem', margin: '24px 0 8px' }}>{t.title}</h2><table className="grid-table"><thead><tr>{t.head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{t.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>))}
      {p.features.length > 0 && <><h2 style={{ fontSize: '1.2rem', margin: '24px 0 8px' }}>Características</h2><ul className="bul">{p.features.map((f) => <li key={f.t}><b>{f.t}.</b> {f.d}</li>)}</ul></>}
      {(p.included.length > 0 || p.optional.length > 0) && <><h2 style={{ fontSize: '1.2rem', margin: '24px 0 8px' }}>Contenido</h2><ul className="bul">{p.included.map((x) => <li key={x}>Incluido: {x}</li>)}{p.optional.map((x) => <li key={x}>Opcional: {x}</li>)}</ul></>}
      {p.notes.length > 0 && <><h2 style={{ fontSize: '1.2rem', margin: '24px 0 8px' }}>Notas</h2><ul className="bul">{p.notes.map((x) => <li key={x}>{x}</li>)}</ul></>}
      <p className="source" style={{ marginTop: 28, borderTop: '1px solid var(--line)', paddingTop: 12 }}>
        Fuente: Catálogo EIGHTEETH 2026, página(s) {p.pdf.join(', ')} del PDF, folios impresos {p.folios}. Este resumen no sustituye el manual del fabricante. Precios y disponibilidad bajo cotización con DSN.
      </p>
    </div>
  );
}
