'use client';
import Link from 'next/link';
import { useQuery } from '@/lib/useQuery';
import { useEffect, useMemo, useState } from 'react';
import { ProductCard, type CardData } from './ProductCard';
import { useApp } from './AppState';
import { Icon } from './Icon';
import { norm } from '@/lib/search';
import { liteRefs, lp } from '@/lib/cart';

export type ExplorerItem = CardData & { catSlug: string; techs: string[]; kindId: string; terms: string };

const PAGE = 24;

export function Explorer({ items, cats, fixedCat }: { items: ExplorerItem[]; cats: { slug: string; name: string }[]; fixedCat?: string }) {
  const { params: sp, update, ready } = useQuery();
  const { favs, history, pub } = useApp();
  const get = (k: string) => sp.get(k) || '';
  const list = (k: string) => (sp.get(k) || '').split(',').filter(Boolean);
  const [q, setQ] = useState('');
  useEffect(() => { if (ready) setQ(get('q')); }, [ready]); // eslint-disable-line
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const cat = fixedCat ? [fixedCat] : list('cat');
  const sub = list('sub'), tipo = list('tipo'), tec = list('tec');
  const orden = get('orden') || 'catalogo', vista = get('vista') === 'lista' ? 'list' : 'grid', soloFav = get('fav') === '1';

  const push = (patch: Record<string, string | string[] | null>) => {
    update(Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, Array.isArray(v) ? v.join(',') : v])));
    setShown(PAGE);
  };
  useEffect(() => { if (!ready) return; const t = setTimeout(() => { if (q !== get('q')) push({ q: q || null }); }, 220); return () => clearTimeout(t); }, [q]); // eslint-disable-line

  const hidden = (id: string) => pub?.flags[id]?.archived;
  // codes, presentations and variants also find their parent model ("P50L-S" → puntas ultrasónicas)
  const refHits = useMemo(() => {
    const nq = norm(q); if (nq.length < 2) return null;
    const ids = new Set<string>();
    for (const r of liteRefs) if ([r.label, ...r.terms].some((t) => norm(t).includes(nq))) ids.add(r.product);
    return ids;
  }, [q]);

  const filtered = useMemo(() => {
    const nq = norm(q);
    let r = items.filter((p) => !hidden(p.id));
    if (nq) r = r.filter((p) => p.terms.includes(nq) || refHits?.has(p.id));
    if (cat.length) r = r.filter((p) => cat.includes(p.catSlug));
    if (sub.length) r = r.filter((p) => sub.includes(p.sub));
    if (tipo.length) r = r.filter((p) => tipo.includes(p.kindId));
    if (tec.length) r = r.filter((p) => p.techs.some((t) => tec.includes(t)));
    if (soloFav) r = r.filter((p) => favs.includes(p.id));
    if (orden === 'az') r = [...r].sort((a, b) => a.name.localeCompare(b.name, 'es'));
    if (orden === 'za') r = [...r].sort((a, b) => b.name.localeCompare(a.name, 'es'));
    if (nq && orden === 'catalogo') r = [...r].sort((a, b) => Number(norm(b.name).startsWith(nq)) - Number(norm(a.name).startsWith(nq)));
    return r;
  }, [items, q, refHits, cat.join(), sub.join(), tipo.join(), tec.join(), soloFav, favs, orden, pub]); // eslint-disable-line

  const base = items.filter((p) => !fixedCat || p.catSlug === fixedCat);
  const subs = [...new Set(base.filter((p) => !cat.length || cat.includes(p.catSlug)).map((p) => p.sub))];
  const techs = [...new Set(base.flatMap((p) => p.techs))].sort();
  const count = (f: (p: ExplorerItem) => boolean) => base.filter(f).length;
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const active = (fixedCat ? 0 : cat.length) + sub.length + tipo.length + tec.length + (soloFav ? 1 : 0) + (q ? 1 : 0);
  const recent = history.filter((id) => items.some((i) => i.id === id)).slice(0, 6);

  return (
    <div className="explorer">
      <aside className="filters" data-open={open} aria-label="Filtros">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.1rem' }}>Filtrar</h2>
          <button className="btn btn-ghost btn-icon btn-sm filters-btn" onClick={() => setOpen(false)} aria-label="Cerrar filtros"><Icon name="close" /></button>
        </div>
        {!fixedCat && (
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend><h3>Sección del catálogo</h3></legend>
            {cats.map((c) => (
              <label key={c.slug} className="check"><input type="checkbox" checked={cat.includes(c.slug)} onChange={() => push({ cat: toggle(cat, c.slug), sub: null })} />{c.name}<span className="c">{count((p) => p.catSlug === c.slug)}</span></label>
            ))}
          </fieldset>
        )}
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend><h3>Especialidad</h3></legend>
          {subs.map((s) => <label key={s} className="check"><input type="checkbox" checked={sub.includes(s)} onChange={() => push({ sub: toggle(sub, s) })} />{s}<span className="c">{count((p) => p.sub === s)}</span></label>)}
        </fieldset>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend><h3>Tipo de artículo</h3></legend>
          {[['equipo', 'Equipos'], ['accesorio', 'Accesorios'], ['consumible', 'Consumibles']].map(([id, n]) => (
            <label key={id} className="check"><input type="checkbox" checked={tipo.includes(id)} onChange={() => push({ tipo: toggle(tipo, id) })} />{n}<span className="c">{count((p) => p.kindId === id)}</span></label>
          ))}
        </fieldset>
        {techs.length > 0 && (
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend><h3>Tecnología</h3></legend>
            {techs.map((t) => <label key={t} className="check"><input type="checkbox" checked={tec.includes(t)} onChange={() => push({ tec: toggle(tec, t) })} />{t}<span className="c">{count((p) => p.techs.includes(t))}</span></label>)}
          </fieldset>
        )}
        <label className="check"><input type="checkbox" checked={soloFav} onChange={() => push({ fav: soloFav ? null : '1' })} />Solo mis favoritos<span className="c">{favs.length}</span></label>
        {active > 0 && <button className="btn btn-ghost btn-sm" onClick={() => { setQ(''); push({ q: null, cat: null, sub: null, tipo: null, tec: null, fav: null }); }}>Restablecer filtros</button>}
      </aside>

      <div>
        <div className="toolbar">
          <label className="q"><Icon name="search" /><span className="sr">Buscar en el catálogo</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, modelo, característica o código" type="search" />
          </label>
          <button className="btn btn-ghost filters-btn" onClick={() => setOpen(true)} aria-expanded={open}><Icon name="filter" />Filtros{active ? ` (${active})` : ''}</button>
          <label><span className="sr">Ordenar</span>
            <select value={orden} onChange={(e) => push({ orden: e.target.value === 'catalogo' ? null : e.target.value })}>
              <option value="catalogo">Orden del catálogo</option><option value="az">Nombre A–Z</option><option value="za">Nombre Z–A</option>
            </select>
          </label>
          <div className="seg" role="group" aria-label="Vista">
            <button aria-pressed={vista === 'grid'} onClick={() => push({ vista: null })} aria-label="Cuadrícula"><Icon name="grid" size={18} /></button>
            <button aria-pressed={vista === 'list'} onClick={() => push({ vista: 'lista' })} aria-label="Lista"><Icon name="list" size={18} /></button>
          </div>
        </div>
        <p className="count-line" aria-live="polite"><b className="num">{filtered.length}</b> {filtered.length === 1 ? 'modelo' : 'modelos'}{q ? ` para «${q}»` : ''}</p>

        {filtered.length === 0 ? (
          <div className="box" style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
            <h3>No encontramos coincidencias</h3>
            <p className="note">Revisa la ortografía, prueba con el nombre de la familia o quita algún filtro. También puedes escribirnos y te ayudamos a encontrar la referencia.</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-sm" onClick={() => { setQ(''); push({ q: null, cat: null, sub: null, tipo: null, tec: null, fav: null }); }}>Ver todo el catálogo</button>
              <Link href="/contacto" className="btn btn-ghost btn-sm">Pedir ayuda</Link>
            </div>
          </div>
        ) : (
          <div className={vista === 'list' ? '' : 'cards'} style={vista === 'list' ? { display: 'grid', gap: 12 } : undefined}>
            {filtered.slice(0, shown).map((p, i) => <ProductCard key={p.id} p={p} view={vista as any} priority={i < 3} />)}
          </div>
        )}
        {filtered.length > shown && <p style={{ marginTop: 20, textAlign: 'center' }}><button className="btn btn-ghost" onClick={() => setShown((s) => s + PAGE)}>Mostrar más ({filtered.length - shown})</button></p>}

        {recent.length > 0 && (
          <div style={{ marginTop: 48 }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center' }}><Icon name="history" />Vistos recientemente</h2>
            <div className="chips">{recent.map((id) => { const p = lp(id)!; return <Link key={id} className="chip" href={`/productos/${p.category}/${p.id}`}>{p.name}</Link>; })}</div>
          </div>
        )}
      </div>
    </div>
  );
}
