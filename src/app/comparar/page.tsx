import type { Metadata } from 'next';
import { Compare, type CmpProduct } from './Compare';
import { products, getProduct, mainImage, productHref, getCategory, accentOf } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Comparador de equipos', description: 'Compara hasta cuatro equipos EIGHTEETH lado a lado: especificaciones, tecnologías y accesorios según el catálogo 2026.', alternates: { canonical: '/comparar' } };

export default async function Page({ searchParams }: { searchParams: Promise<{ ids?: string }> }) {
  const ids = ((await searchParams).ids || '').split(',').filter((x) => getProduct(x)).slice(0, 4);
  const sel: CmpProduct[] = ids.map((id) => {
    const p = getProduct(id)!; const m = mainImage(p);
    const rows: [string, string][] = [...p.specs, ...(p.specGroups || []).flatMap((g) => g.rows)];
    for (const v of p.variants) if (v.specs) for (const [k, val] of v.specs) rows.push([`${k} · ${v.name}`, val]);
    return { id, name: p.name, href: productHref(p), img: m.src, tone: accentOf(p), category: getCategory(p.category)!.name, sub: p.subcategory,
      tagline: p.tagline, rows, techs: p.technologies, included: p.included, optional: p.optional, pdf: p.pdf, hasVariants: Boolean(p.variants.length || p.presentations || p.groups || p.options) };
  });
  const options = products.map((p) => ({ id: p.id, name: p.name, group: getCategory(p.category)!.name, sub: p.subcategory }));
  return (
    <div className="wrap" style={{ paddingBottom: 96 }}>
      <div className="cat-hero">
        <h1>Comparador de equipos</h1>
        <p>Elige de dos a cuatro equipos. Cuando el catálogo no publica un dato para un modelo, lo verás como «Sin dato en el catálogo»; eso no significa que el equipo carezca de la función.</p>
      </div>
      <Compare selected={sel} options={options} ids={ids} />
    </div>
  );
}
