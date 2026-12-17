'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { useApp } from './AppState';
import { Icon } from './Icon';
import { money } from '@/lib/cart';

export type CardData = {
  id: string; name: string; href: string; img: string; imgW: number; imgH: number; tone: string;
  category: string; sub: string; kind: string; tagline: string; summary: string; highlights: string[]; hasVariants: boolean; alt?: string; photos?: number;
};

export function ProductCard({ p, view = 'grid', priority = false }: { p: CardData; view?: 'grid' | 'list'; priority?: boolean }) {
  const { add, favs, toggleFav, compare, toggleCompare, priceOf } = useApp();
  const price = p.hasVariants ? null : priceOf({ productId: p.id });
  const fav = favs.includes(p.id), cmp = compare.includes(p.id);
  return (
    <article className={`card ${view === 'list' ? 'list' : ''}`} style={{ ['--tone' as any]: p.tone }}>
      <Link href={p.href} className="pic" tabIndex={-1} aria-hidden="true">
        <img src={p.img} alt="" width={p.imgW} height={p.imgH} loading={priority ? 'eager' : 'lazy'} className={p.imgH > p.imgW * 1.15 ? 'tall' : undefined} />
        {p.alt && <img src={p.alt} alt="" className="pic-alt" loading="lazy" width={640} height={400} />}
        {p.photos && p.photos > 1 ? <span className="pic-n num">{p.photos} fotos</span> : null}
      </Link>
      <div className="body">
        <div className="meta"><span>{p.category}</span><span aria-hidden="true">·</span><span>{p.kind}</span></div>
        <h3><Link href={p.href}>{p.name}</Link></h3>
        <p className="sum">{p.summary}</p>
        <ul className="attrs" aria-label="Atributos principales">{p.highlights.slice(0, 3).map((h) => <li key={h}>{h}</li>)}</ul>
        {price != null && <div className="price num">{money(price)}</div>}
      </div>
      <div className="actions">
        {p.hasVariants
          ? <Link href={p.href} className="btn btn-sm">Elegir modelo</Link>
          : <button className="btn btn-sm" onClick={() => add({ productId: p.id })}><Icon name="plus" />Cotizar</button>}
        <button className="toggle-ic" aria-pressed={cmp} onClick={() => toggleCompare(p.id)} aria-label={cmp ? `Quitar ${p.name} del comparador` : `Comparar ${p.name}`} title="Comparar"><Icon name="compare" /></button>
        <button className="toggle-ic" aria-pressed={fav} onClick={() => toggleFav(p.id)} aria-label={fav ? `Quitar ${p.name} de favoritos` : `Guardar ${p.name} en favoritos`} title="Favorito"><Icon name="heart" /></button>
      </div>
    </article>
  );
}

/** Marks a product as viewed (local history). */
export function SeenMarker({ id }: { id: string }) {
  const { seen } = useApp();
  useEffect(() => { seen(id); }, [id, seen]);
  return null;
}
