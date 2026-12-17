'use client';
import Link from 'next/link';
import { useQuery } from '@/lib/useQuery';
import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@/components/Icon';
import { norm } from '@/lib/search';

export type PageInfo = { n: number; title: string; folios?: string; products: { id: string; name: string; href: string }[] };

export function Viewer({ pages, index }: { pages: PageInfo[]; index: { name: string; items: { id: string; name: string; page: number; href: string }[] }[] }) {
  const { params, update, ready } = useQuery();
  const [n, setN] = useState(1);
  const [q, setQ] = useState('');
  useEffect(() => { if (ready) setN(Math.min(61, Math.max(1, parseInt(params.get('p') || '1') || 1))); }, [ready]); // eslint-disable-line
  useEffect(() => { if (ready) update({ p: String(n) }); }, [n, ready]); // eslint-disable-line
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).tagName === 'INPUT') return; if (e.key === 'ArrowRight') setN((x) => Math.min(61, x + 1)); if (e.key === 'ArrowLeft') setN((x) => Math.max(1, x - 1)); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, []);
  const pg = pages[n - 1];
  const filtered = useMemo(() => index.map((g) => ({ ...g, items: g.items.filter((i) => !q || norm(i.name).includes(norm(q))) })).filter((g) => g.items.length), [index, q]);
  return (
    <div className="viewer">
      <nav className="viewer-index" aria-label="Índice del catálogo">
        <label className="toolbar" style={{ margin: 0 }}><span className="q" style={{ minWidth: 0 }}><Icon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar modelo" aria-label="Buscar modelo en el índice" /></span></label>
        <button aria-current={n <= 3} onClick={() => setN(1)}>Preliminares <span className="note num">1–3</span></button>
        {filtered.map((g) => (
          <div key={g.name}>
            <p className="note" style={{ fontWeight: 700, margin: '8px 8px 2px' }}>{g.name}</p>
            {g.items.map((i) => <button key={i.id} aria-current={pg.products.some((p) => p.id === i.id)} onClick={() => setN(i.page)}>{i.name}<span className="note num">{i.page}</span></button>)}
          </div>
        ))}
      </nav>
      <div>
        <div className="viewer-bar">
          <div>
            <h2 style={{ fontSize: '1.2rem' }}>{pg.title}</h2>
            <p className="note">Página {n} de 61 del PDF{pg.folios ? ` · folios impresos ${pg.folios}` : ''}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-ghost btn-icon" onClick={() => setN((x) => Math.max(1, x - 1))} disabled={n === 1} aria-label="Página anterior"><Icon name="left" /></button>
            <button className="btn btn-ghost btn-icon" onClick={() => setN((x) => Math.min(61, x + 1))} disabled={n === 61} aria-label="Página siguiente"><Icon name="right" /></button>
            <a className="btn btn-ghost btn-sm" href={`/documentos/catalogo-eighteeth-2026.pdf#page=${n}`} target="_blank" rel="noopener"><Icon name="external" />Abrir PDF en esta página</a>
            <a className="btn btn-sm" href="/documentos/catalogo-eighteeth-2026.pdf" download><Icon name="download" />Descargar PDF</a>
          </div>
        </div>
        <div className="viewer-page"><img key={n} src={`/catalogo/paginas/${String(n).padStart(2, '0')}.webp`} alt={`Catálogo EIGHTEETH 2026, página ${n}: ${pg.title}`} width={1207} height={825} /></div>
        {pg.products.length > 0 && <p style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>{pg.products.map((p) => <Link key={p.id} className="chip" href={p.href}>Ver ficha de {p.name} →</Link>)}</p>}
        <div className="pages-strip" aria-label="Miniaturas">
          {pages.map((p) => <button key={p.n} aria-current={p.n === n} onClick={() => setN(p.n)} aria-label={`Página ${p.n}: ${p.title}`}><img src={`/catalogo/paginas/${String(p.n).padStart(2, '0')}-t.webp`} alt="" width={300} height={205} loading="lazy" /><span>{p.n}</span></button>)}
        </div>
      </div>
    </div>
  );
}
