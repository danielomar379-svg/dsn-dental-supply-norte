import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Explorer } from '@/components/Explorer';
import { explorerItems, explorerCats } from '@/lib/explorer';
import { categories, getCategory } from '@/lib/catalog';

export const dynamicParams = false;
export function generateStaticParams() { return categories.map((c) => ({ categoria: c.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ categoria: string }> }): Promise<Metadata> {
  const c = getCategory((await params).categoria);
  if (!c) return {};
  return { title: `${c.name} · EIGHTEETH`, description: `${c.blurb} Sección ${c.n} del Catálogo EIGHTEETH 2026 en DSN Dental Supply Norte.`, alternates: { canonical: `/productos/${c.slug}` } };
}

export default async function Categoria({ params }: { params: Promise<{ categoria: string }> }) {
  const c = getCategory((await params).categoria);
  if (!c) notFound();
  return (
    <div className="wrap">
      <div className="cat-hero">
        <nav className="crumbs" aria-label="Migas de pan"><Link href="/">Inicio</Link><span aria-hidden="true">/</span><Link href="/productos">Productos</Link><span aria-hidden="true">/</span><span>{c.name}</span></nav>
        <h1>{c.name}</h1>
        <p>{c.blurb} {c.indexEntries ? <>Sección {c.n} del catálogo: {c.indexEntries} {c.indexEntries === 1 ? 'entrada' : 'entradas'} del índice, {c.models} {c.models === 1 ? 'ficha' : 'fichas'} de modelo en este sitio.</> : <>{c.models} {c.models === 1 ? 'ficha' : 'fichas'} de modelo en este sitio, con información del fabricante.</>}</p>
      </div>
      <Explorer items={explorerItems()} cats={explorerCats()} fixedCat={c.slug} />
      <div style={{ height: 80 }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: '/' }, { '@type': 'ListItem', position: 2, name: 'Productos', item: '/productos' }, { '@type': 'ListItem', position: 3, name: c.name, item: `/productos/${c.slug}` }] }) }} />
    </div>
  );
}
