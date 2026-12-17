'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '@/components/AppState';
import { Icon } from '@/components/Icon';

export type CmpProduct = { id: string; name: string; href: string; img: string; tone: string; category: string; sub: string; tagline: string; rows: [string, string][]; techs: string[]; included: string[]; optional: string[]; pdf: number[]; hasVariants: boolean };

export function Compare({ selected, options, ids }: { selected: CmpProduct[]; options: { id: string; name: string; group: string; sub: string }[]; ids: string[] }) {
  const router = useRouter();
  const { compare, clearCompare, add, say } = useApp();
  const [onlyDiff, setOnlyDiff] = useState(false);
  const set = (next: string[]) => router.replace(`/comparar${next.length ? `?ids=${next.join(',')}` : ''}`, { scroll: false });
  // arriving without ids: use the comparison list saved in this browser
  useEffect(() => { if (!ids.length && compare.length) set(compare); }, [compare.length]); // eslint-disable-line

  const labels = useMemo(() => {
    const out: string[] = [];
    for (const p of selected) for (const [k] of p.rows) if (!out.includes(k)) out.push(k);
    return out;
  }, [selected]);
  const val = (p: CmpProduct, k: string) => p.rows.find((r) => r[0] === k)?.[1];
  const rowsAll = [
    { k: 'Sección', get: (p: CmpProduct) => p.category },
    { k: 'Especialidad', get: (p: CmpProduct) => p.sub },
    ...labels.map((k) => ({ k, get: (p: CmpProduct) => val(p, k) })),
    { k: 'Tecnologías', get: (p: CmpProduct) => p.techs.join(', ') || undefined },
    { k: 'Incluido', get: (p: CmpProduct) => p.included.join('; ') || undefined },
    { k: 'Opcional', get: (p: CmpProduct) => p.optional.join('; ') || undefined },
    { k: 'Páginas del catálogo', get: (p: CmpProduct) => p.pdf.length ? p.pdf.join(', ') : 'Catálogo independiente' },
  ];
  const rows = rowsAll.filter((r) => {
    if (!onlyDiff) return true;
    const vals = selected.map((p) => r.get(p) ?? '');
    return new Set(vals).size > 1;
  });
  const sameSection = new Set(selected.map((p) => p.sub)).size <= 1;

  return (
    <div>
      <div className="toolbar no-print">
        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="sr">Agregar equipo</span>
          <select value="" onChange={(e) => { if (!e.target.value) return; if (ids.length >= 4) { say('El comparador admite hasta cuatro equipos.'); return; } set([...ids, e.target.value]); }} disabled={ids.length >= 4}>
            <option value="">{ids.length >= 4 ? 'Máximo cuatro equipos' : '+ Agregar equipo'}</option>
            {[...new Set(options.map((o) => o.group))].map((g) => (
              <optgroup key={g} label={g}>{options.filter((o) => o.group === g && !ids.includes(o.id)).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</optgroup>
            ))}
          </select>
        </label>
        <label className="check"><input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} />Solo diferencias</label>
        <span style={{ flex: 1 }} />
        {selected.length > 0 && <>
          <button className="btn btn-ghost btn-sm" onClick={() => window.print()}><Icon name="print" />Exportar a PDF</button>
          <button className="btn btn-sm" onClick={() => { selected.forEach((p) => add({ productId: p.id })); router.push('/cotizacion'); }}><Icon name="cart" />Cotizar los {selected.length}</button>
          <button className="btn btn-ghost btn-sm" onClick={() => { clearCompare(); set([]); }}>Limpiar</button>
        </>}
      </div>
      {selected.length > 1 && !sameSection && <p className="alert info no-print" style={{ marginBottom: 16 }}>Estás comparando equipos de especialidades distintas; muchas filas no coincidirán.</p>}
      {selected.length === 0 ? (
        <div className="box" style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
          <h2 style={{ fontSize: '1.3rem' }}>Aún no hay equipos en el comparador</h2>
          <p className="note">Usa el botón de comparar en las tarjetas o elige equipos arriba. Algunas comparaciones útiles:</p>
          <div className="chips">
            <Link className="chip" href="/comparar?ids=helios-500,helios-680">Helios 500 vs 680</Link>
            <Link className="chip" href="/comparar?ids=e-connect-s,e-connect-s-plus">E-connect S vs S+</Link>
            <Link className="chip" href="/comparar?ids=hyperlight,hyperlight-g,hyperlight-m">HyperLight, G y M</Link>
            <Link className="chip" href="/comparar?ids=curingpen,curingpen-e,curingpen-x">Lámparas CuringPen</Link>
            <Link className="chip" href="/comparar?ids=e-value,e-value-e,e-xtreme">E-value, E-value E y E-xtreme</Link>
          </div>
        </div>
      ) : (
        <div className="table-scroll" style={{ border: 0, background: 'transparent' }}>
          <table className="cmp">
            <thead><tr><th scope="col"><span className="sr">Característica</span></th>
              {selected.map((p) => (
                <th key={p.id} scope="col" style={{ minWidth: 220 }}>
                  <div style={{ display: 'grid', gap: 8 }}>
                    <div style={{ background: p.tone, borderRadius: 14, overflow: 'hidden', aspectRatio: '4 / 3' }}><img src={p.img} alt="" width={240} height={180} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
                    <Link href={p.href} style={{ fontFamily: 'var(--f-display)', fontSize: '1.1rem', color: 'var(--ink)', textDecoration: 'none' }}>{p.name}</Link>
                    <span className="note">{p.tagline}</span>
                    <span className="no-print" style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm" onClick={() => p.hasVariants ? router.push(p.href) : add({ productId: p.id })}>{p.hasVariants ? 'Elegir modelo' : 'Cotizar'}</button>
                      <button className="btn btn-ghost btn-sm btn-icon" onClick={() => set(ids.filter((x) => x !== p.id))} aria-label={`Quitar ${p.name}`}><Icon name="close" size={16} /></button>
                    </span>
                  </div>
                </th>
              ))}
            </tr></thead>
            <tbody>
              {rows.map((r) => {
                const vals = selected.map((p) => r.get(p));
                const differs = new Set(vals.map((v) => v ?? '')).size > 1;
                return (
                  <tr key={r.k}><th scope="row">{r.k}</th>
                    {vals.map((v, i) => <td key={i} className={differs ? 'diff' : ''}>{v ?? <span className="na">Sin dato en el catálogo</span>}</td>)}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="print-only" style={{ marginTop: 16 }}>Comparación generada el {new Date().toLocaleDateString('es-MX')} con datos del Catálogo EIGHTEETH 2026 · DSN Dental Supply Norte.</p>
    </div>
  );
}
