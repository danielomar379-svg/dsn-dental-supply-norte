'use client';
import { useEffect, useMemo, useState } from 'react';
import type { Limas, LimaLine, LimaRef } from '@/lib/catalog';
import { useApp } from './AppState';
import { useQuery } from '@/lib/useQuery';
import { fileRef } from '@/lib/cart';
import { Icon } from './Icon';

/** Accent for each line, sampled from its package in the catalog photos. */
const TONE: Record<string, [string, string]> = {
  eflex: ['#c96a77', '#fbe9ec'], blue: ['#4a63b8', '#e8ecfa'], gold: ['#b68a2e', '#f8f0dc'], mini: ['#b95a93', '#f8e6f1'],
  one: ['#5d6f86', '#e9eef4'], rec: ['#a9963f', '#f6f2dc'], rt: ['#c2643a', '#f9e8df'], s: ['#3f9a86', '#e2f3ef'],
};
const KIND: Record<string, string> = { individual: 'Individual', surtido: 'Surtido', secuencia: 'Set', permeabilizacion: 'Permeabilización' };
const taper = (t?: string) => (t ? t.split(' y ').map((x) => `.${x}`).join(' y ') : '—');
const sizeOf = (r: LimaRef) => (r.file ? r.file : r.size != null ? String(r.size) : '—');

export function LimasExplorer({ data, productId }: { data: Limas; productId: string }) {
  const { add } = useApp();
  const { params, ready } = useQuery();
  const [lineId, setLine] = useState(data.lines[0].id);
  const [len, setLen] = useState<number | null>(null);
  const [tap, setTap] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [hit, setHit] = useState<string | null>(null);
  const [photo, setPhoto] = useState(0);
  const [added, setAdded] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    const l = params.get('linea'), c = params.get('lima');
    if (l && data.lines.some((x) => x.id === l)) setLine(l);
    if (c) { setHit(c); setTimeout(() => document.getElementById(`lima-${c}`)?.scrollIntoView({ block: 'center' }), 120); }
  }, [ready]); // eslint-disable-line

  const L = data.lines.find((x) => x.id === lineId)!;
  useEffect(() => { setLen(null); setTap(null); setPhoto(0); }, [lineId]);
  const lengths = useMemo(() => [...new Set(L.refs.map((r) => r.length).filter((x): x is number => x != null))].sort((a, b) => a - b), [L]);
  const tapers = useMemo(() => [...new Set(L.refs.map((r) => r.taper).filter(Boolean) as string[])].sort(), [L]);
  const rows = L.refs.filter((r) => (len == null || r.length === len) && (tap == null || r.taper === tap)
    && (!q || `${r.code} ${r.text}`.toLowerCase().includes(q.toLowerCase().trim())));
  const [c, bg] = TONE[L.id] || ['#074d8a', '#eef2f6'];
  const ph = L.photos[photo] || L.photos[0];
  const pairs = L.photos.reduce<string[]>((acc, p) => (acc.includes(p.caption) ? acc : [...acc, p.caption]), []);

  const doAdd = (r: LimaRef) => { add({ productId, ref: fileRef(L.id, r.code) }); setAdded(r.code); setTimeout(() => setAdded(null), 1600); };

  return (
    <div className="limas" style={{ ['--lc' as any]: c, ['--lb' as any]: bg }}>
      <div className="limas-lines" role="tablist" aria-label="Líneas E-FLEX">
        {data.lines.map((x) => {
          const [cc] = TONE[x.id] || ['#074d8a'];
          return (
            <button key={x.id} role="tab" aria-selected={x.id === lineId} className="limas-line" style={{ ['--c' as any]: cc }} onClick={() => setLine(x.id)}>
              <i aria-hidden="true" />
              <b>{x.name}</b>
              <small>{x.refs.length} {x.refs.length === 1 ? 'referencia' : 'referencias'}</small>
            </button>
          );
        })}
      </div>

      <div className="limas-body" key={L.id}>
        <div className="limas-visual">
          <div className="limas-photo">
            {L.photos.map((p, k) => (
              <img key={p.src} src={p.src} alt={k === photo ? `${p.caption}, ${p.role === 'empaque' ? 'empaque' : 'blíster con las limas'}` : ''} width={p.w} height={p.h}
                data-on={k === photo} loading="lazy" />
            ))}
            <span className="limas-tag">{ph.role === 'empaque' ? 'Empaque' : 'Blíster'} · {ph.caption}</span>
          </div>
          <div className="limas-thumbs" role="group" aria-label="Fotografías de la línea">
            {L.photos.map((p, k) => (
              <button key={p.src} aria-current={k === photo} onClick={() => setPhoto(k)} aria-label={`${p.caption}: ${p.role}`}>
                <img src={p.src} alt="" width={p.w} height={p.h} loading="lazy" />
              </button>
            ))}
          </div>
          <p className="source">Imagen visual del catálogo de limas, página{pairs.length ? ` ${ph.page}` : ''}. {data.stock}.</p>
        </div>

        <div className="limas-info">
          <div className="limas-head">
            <span className="eyebrow">Línea · Limas NiTi</span>
            <h3>{L.name}</h3>
            <dl className="limas-facts">
              <div><dt>Referencias</dt><dd className="num">{L.refs.length}</dd></div>
              <div><dt>Longitudes</dt><dd className="num">{lengths.length ? lengths.map((x) => `${x}`).join(' · ') + ' mm' : '—'}</dd></div>
              <div><dt>Conicidades</dt><dd className="num">{tapers.length ? tapers.map((t) => taper(t)).join(' · ') : '—'}</dd></div>
              <div><dt>Empaque</dt><dd>6 limas</dd></div>
            </dl>
          </div>

          <div className="limas-filters">
            {lengths.length > 1 && (
              <div className="seg" role="group" aria-label="Filtrar por longitud">
                <button aria-pressed={len == null} onClick={() => setLen(null)}>Todas</button>
                {lengths.map((x) => <button key={x} aria-pressed={len === x} onClick={() => setLen(len === x ? null : x)}>{x} mm</button>)}
              </div>
            )}
            {tapers.length > 1 && (
              <div className="seg" role="group" aria-label="Filtrar por conicidad">
                <button aria-pressed={tap == null} onClick={() => setTap(null)}>Toda conicidad</button>
                {tapers.map((t) => <button key={t} aria-pressed={tap === t} onClick={() => setTap(tap === t ? null : t)}>{taper(t)}</button>)}
              </div>
            )}
            {L.refs.length > 8 && (
              <label className="limas-q"><Icon name="search" size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Código o medida, ej. 25/04" aria-label="Buscar en la línea" /></label>
            )}
          </div>

          <div className="table-scroll limas-table">
            <table className="grid-table">
              <thead><tr><th scope="col">Código</th><th scope="col">Referencia</th><th scope="col">Calibre</th><th scope="col">Conicidad</th><th scope="col">Longitud</th><th scope="col">Tipo</th><th scope="col"><span className="sr">Agregar</span></th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.code + r.text} id={`lima-${r.code}`} data-hit={hit === r.code}>
                    <th scope="row"><span className="lcode num">{r.code}</span>{r.check && <span className="lcheck" title={r.check}><Icon name="dot" size={10} /> Confirmar</span>}</th>
                    <td>{r.text.replace(/^EFLEX/, 'E-FLEX').replace(/\s+MM$/, ' mm')}{r.variant ? <small className="note"> · {r.variant}</small> : null}</td>
                    <td className="num">{sizeOf(r)}</td>
                    <td className="num">{taper(r.taper)}</td>
                    <td className="num">{r.length != null ? `${r.length} mm` : '—'}</td>
                    <td>{KIND[r.kind] || r.kind}</td>
                    <td className="lact"><button className="btn btn-sm lbtn" onClick={() => doAdd(r)} aria-label={`Agregar ${r.text} a la cotización`}>{added === r.code ? <><Icon name="check" size={16} />Agregada</> : <><Icon name="plus" size={16} />Agregar</>}</button></td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={7} className="empty">Ninguna referencia coincide con el filtro.</td></tr>}
              </tbody>
            </table>
          </div>
          {L.refs.some((r) => r.check) && (
            <p className="note"><b>Confirmar:</b> {[...new Set(L.refs.filter((r) => r.check).map((r) => `${r.code}: ${r.check}`))].join(' ')}</p>
          )}
        </div>
      </div>
      <ul className="bul note limas-notes">
        <li>{data.pack}. {data.stock}: la disponibilidad se confirma al cotizar.</li>
        {data.notes.map((n) => <li key={n}>{n}</li>)}
      </ul>
    </div>
  );
}
