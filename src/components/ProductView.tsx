'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@/lib/useQuery';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Product } from '@/lib/catalog';
import { sourceLabel } from '@/lib/source';
import { useApp } from './AppState';
import { Icon } from './Icon';
import { money, describe, type CartLine } from '@/lib/cart';
import { waLink } from './Footer';

type GImg = { src: string; thumb: string; w: number; h: number; label: string; source: string; fit: 'cover' | 'contain' };

function Gallery({ p, tone }: { p: Product; tone: string }) {
  const imgs: GImg[] = useMemo(() => {
    const cat: GImg[] = p.images.map((im) => ({ src: im.src, thumb: im.src, w: im.w, h: im.h, label: roleName(im.role), source: im.doc === 'propia' ? 'Imagen de producto DSN' : im.doc ? `${(p.doc && p.doc.id === im.doc ? p.doc.title : p.coneDoc?.title) || 'Información del fabricante'}, página ${im.pdfPage}` : `Catálogo EIGHTEETH 2026, página ${im.pdfPage}`, fit: (im.h > im.w * 1.15 || im.role !== 'main' ? 'contain' : 'cover') as GImg['fit'] }));
    const fab: GImg[] = p.gallery.map((im, k) => ({ src: im.src, thumb: im.thumb, w: im.w, h: im.h, label: `imagen ${k + 1} del fabricante`, source: 'Imagen del fabricante EIGHTEETH', fit: 'cover' as const }));
    // Sharpest first: the manufacturer's photography leads when it exists, then the catalog photos.
    // A DSN product photo chosen as main always leads; otherwise the sharpest manufacturer photo does.
    if (p.images[0]?.doc === 'propia') return [...cat, ...fab];
    return [...fab.slice(0, 1), ...cat, ...fab.slice(1)];
  }, [p]);
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const touch = useRef<number | null>(null);
  const cur = imgs[i];
  const go = (n: number) => { setI((n + imgs.length) % imgs.length); setZoom(false); };
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); };
    window.addEventListener('keydown', k); document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open, i]); // eslint-disable-line
  return (
    <div className="gallery">
      <div className="gallery-main" style={{ ['--tone' as any]: tone }}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); touch.current = null; }}>
        {imgs.map((im, k) => (
          <img key={im.src} src={im.src} alt={k === i ? `${p.name}: ${im.label}` : ''} width={im.w} height={im.h} data-on={k === i} className={im.fit}
            fetchPriority={k === 0 ? 'high' : 'low'} loading="eager" decoding="async" />
        ))}
        <button className="gallery-zoom" onClick={() => setOpen(true)} aria-label={`Ampliar imagen ${i + 1} de ${imgs.length}`}><Icon name="zoom" size={16} /> Ampliar</button>
        {imgs.length > 1 && <>
          <button className="gallery-arrow l" onClick={() => go(i - 1)} aria-label="Imagen anterior"><Icon name="left" /></button>
          <button className="gallery-arrow r" onClick={() => go(i + 1)} aria-label="Imagen siguiente"><Icon name="right" /></button>
          <span className="gallery-count num" aria-hidden="true">{String(i + 1).padStart(2, '0')} / {String(imgs.length).padStart(2, '0')}</span>
        </>}
      </div>
      {imgs.length > 1 && (
        <div className="thumbs" role="group" aria-label="Fotografías">
          {imgs.map((im, k) => <button key={im.src} aria-current={k === i} onClick={() => go(k)} aria-label={`Ver ${im.label}`}><img src={im.thumb} alt="" width={76} height={76} loading="lazy" /></button>)}
        </div>
      )}
      <p className="source">{cur.source}.{p.gallery.length ? ` ${p.images.length} ${p.images.length === 1 ? 'foto' : 'fotos'} de producto y ${p.gallery.length} del sitio del fabricante.` : ''}</p>
      {open && (
        <div className="lb" role="dialog" aria-modal="true" aria-label={`Galería de ${p.name}`}>
          <div className="lb-top">
            <span>{p.name} · {cur.label} · {i + 1}/{imgs.length}</span>
            <span style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost-dark btn-icon" onClick={() => setZoom((z) => !z)} aria-pressed={zoom} aria-label="Acercar"><Icon name="zoom" /></button>
              <button className="btn btn-ghost-dark btn-icon" onClick={() => setOpen(false)} aria-label="Cerrar" autoFocus><Icon name="close" /></button>
            </span>
          </div>
          <div className="lb-img" onClick={() => setZoom((z) => !z)}>
            <img key={cur.src} src={cur.src} alt={`${p.name}: ${cur.label}`} style={{ transform: zoom ? 'scale(1.8)' : 'none', cursor: zoom ? 'zoom-out' : 'zoom-in' }} />
          </div>
          {imgs.length > 1 && <>
            <button className="btn btn-ghost-dark btn-icon lb-nav" style={{ left: 12 }} onClick={() => go(i - 1)} aria-label="Anterior"><Icon name="left" /></button>
            <button className="btn btn-ghost-dark btn-icon lb-nav" style={{ right: 12 }} onClick={() => go(i + 1)} aria-label="Siguiente"><Icon name="right" /></button>
          </>}
          <div className="lb-strip">{imgs.map((im, k) => <button key={im.src} aria-current={k === i} onClick={() => go(k)} aria-label={`Ver ${im.label}`}><img src={im.thumb} alt="" /></button>)}</div>
        </div>
      )}
    </div>
  );
}
const roleName = (r: string) => ({ main: 'vista principal', catalogo: 'foto del catálogo', detail: 'detalle', accessories: 'accesorios', side: 'vista lateral', family: 'familia', scene: 'escena', front: 'vista frontal', head: 'cabezal', optics: 'óptica', overview: 'descripción de controles', mounting: 'planos de montaje', handpieces: 'piezas de mano', views: 'vistas', top: 'vista superior', sizes: 'tamaños', ip68: 'protección IP68', set: 'conjunto', 'e-asp1': 'pieza de mano E-ASP1', posiciones: 'posiciones del paciente', panoramica: 'imagen panorámica', 'ceph-lat': 'cefalometría lateral', planos: 'planos y dimensiones', bandeja: 'bandeja del kit', cuerpo: 'cuerpo de escaneo', aplicaciones: 'aplicación clínica', verificacion: 'verificación digital', iluminacion: 'iluminación LED', pora: 'equilibrio PORA', consulta: 'en consulta', controles: 'ubicación de controles', pantalla: 'pantalla LCD', conexion: 'conexión con E-CONNECT', 'pantalla-asw': 'pantalla a color', interfaz: 'equipo y base', carga: 'carga inalámbrica', medicion: 'conexión de accesorios', accesorios: 'accesorios', tca: 'modo TCA', esam: 'plano con contraángulo E-SAM', 'e-cas': 'contraángulo E-CAS', 'e-cap': 'contraángulo E-CAP', motor: 'motor con lima', manejo: 'en la mano', cabezal: 'cabezal E-CAN Mini', mano: 'en la mano', ruido: 'motor silencioso', base: 'sobre su base' } as Record<string, string>)[r] || r;

export function ProductView({ p, tone, categoryName, middle }: { p: Product; tone: string; categoryName: string; middle?: React.ReactNode }) {
  const router = useRouter();
  const { params, update, ready } = useQuery();
  const { add, priceOf, toggleCompare, compare, favs, toggleFav, pub } = useApp();
  const [variant, setVariant] = useState<string | undefined>();
  const [ref, setRef] = useState<string | undefined>();
  const [opts, setOpts] = useState<Record<string, string>>(() => Object.fromEntries((p.options || []).map((o) => [o.id, ''])));
  const [numero, setNumero] = useState<string>('');
  const [qty, setQty] = useState(1);
  const [loaded, setLoaded] = useState(false);
  // adopt the shared URL (?v=, ?ref=, ?numero=, options) once, after hydration
  useEffect(() => {
    if (!ready || loaded) return;
    const v = params.get('v'); const r = params.get('ref');
    if (v && (p.variants.some((x) => x.id === v) || p.presentations?.some((x) => x.id === v))) setVariant(v);
    if (r && p.groups?.some((g) => g.items.some((i) => i.codes.includes(r)))) { setRef(r); setTimeout(() => document.getElementById(`tip-${r}`)?.scrollIntoView({ block: 'center' }), 50); }
    if (params.get('numero')) setNumero(params.get('numero')!);
    setOpts((o) => Object.fromEntries(Object.keys(o).map((k) => [k, params.get(k) || ''])));
    setLoaded(true);
  }, [ready]); // eslint-disable-line

  const pres = p.presentations?.find((x) => x.id === variant);
  useEffect(() => { if (loaded && pres && !pres.numbers.includes(numero)) setNumero(pres.numbers.length === 1 ? pres.numbers[0] : ''); }, [variant]); // eslint-disable-line
  useEffect(() => { if (loaded) update({ v: variant, ref, numero, ...opts }); }, [variant, ref, numero, opts, loaded]); // eslint-disable-line

  const needsVariant = Boolean(p.presentations || p.groups);
  const optsMissing = (p.options || []).filter((o) => !opts[o.id]);
  const line: Omit<CartLine, 'qty'> | null = useMemo(() => {
    if (p.groups) return ref ? { productId: p.id, ref } : null;
    if (p.presentations) return variant && numero ? { productId: p.id, variant, opts: { numero } } : null;
    if (optsMissing.length) return null;
    const o = Object.fromEntries(Object.entries(opts).filter(([, v]) => v));
    return { productId: p.id, variant, opts: Object.keys(o).length ? o : undefined };
  }, [p, ref, variant, numero, opts, optsMissing.length]);
  const desc = line ? describe(line) : null;
  const price = line ? priceOf(line) : null;
  const v = p.variants.find((x) => x.id === variant);
  const specs = useMemo(() => {
    if (!v?.specs) return p.specs;
    const labels = new Set(v.specs.map((s) => s[0]));
    return [...v.specs, ...p.specs.filter((s) => !labels.has(s[0]))];
  }, [p, v]);
  const wa = pub?.settings.whatsapp;
  const missingMsg = p.groups ? 'Elige un código de punta.' : p.presentations ? (variant ? 'Elige el número.' : 'Elige la presentación y el número.') : optsMissing.length ? `Elige: ${optsMissing.map((o) => o.label.toLowerCase()).join(', ')}.` : '';

  return (
    <>
      <div className="wrap pd-top" id="resumen">
        <Gallery p={p} tone={tone} />
        <div className="pd-info">
          <nav className="crumbs" aria-label="Migas de pan" style={{ marginBottom: 0 }}>
            <Link href="/">Inicio</Link><span aria-hidden="true">/</span><Link href="/productos">Productos</Link><span aria-hidden="true">/</span><Link href={`/productos/${p.category}`}>{categoryName}</Link>
          </nav>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="flag">{p.subcategory}</span><span className="flag">{p.kindLabel}</span><span className="flag">EIGHTEETH</span>
          </div>
          <h1 className="pd-title">{p.name}</h1>
          <p className="tagline">{p.tagline}</p>
          <p className="summary">{p.summary}</p>
          {p.highlights.length > 0 && <div className="hl">{p.highlights.slice(0, 3).map((h) => <div key={h}>{h}</div>)}</div>}

          {p.variants.length > 0 && (
            <div className="picker">
              <label className="t" id="vlabel">{p.variantsLabel || 'Variante'}{p.variants.length > 1 && !needsVariant ? ' (opcional para cotizar)' : ''}</label>
              <div className="opts" role="group" aria-labelledby="vlabel">
                {p.variants.map((x) => <button key={x.id} className="opt" aria-pressed={variant === x.id} onClick={() => setVariant(variant === x.id ? undefined : x.id)}>{x.name}{x.note ? <small>{x.note}</small> : null}</button>)}
              </div>
            </div>
          )}
          {p.presentations && (
            <>
              <div className="picker">
                <label className="t" id="plabel">Presentación</label>
                <div className="opts" role="group" aria-labelledby="plabel">
                  {p.presentations.map((x) => <button key={x.id} className="opt" aria-pressed={variant === x.id} onClick={() => setVariant(x.id)}>{x.name}<small>{x.box}</small></button>)}
                </div>
              </div>
              {pres && (
                <div className="picker">
                  <label className="t" id="nlabel">Número (solo los que existen en {pres.name})</label>
                  <div className="opts" role="group" aria-labelledby="nlabel">
                    {pres.numbers.map((n, k) => <button key={n} className="opt" aria-pressed={numero === n} onClick={() => setNumero(n)}>No. {n}<small>{pres.colors[k]}</small></button>)}
                  </div>
                </div>
              )}
            </>
          )}
          {(p.options || []).map((o) => (
            <div className="picker" key={o.id}>
              <label className="t" id={`o-${o.id}`}>{o.label}</label>
              <div className="opts" role="group" aria-labelledby={`o-${o.id}`}>
                {o.values.map((val) => <button key={val} className="opt" aria-pressed={opts[o.id] === val} onClick={() => setOpts((s) => ({ ...s, [o.id]: val }))}>{val}</button>)}
              </div>
            </div>
          ))}
          {p.groups && <p className="note">Selecciona un código en la tabla de puntas de abajo. {ref ? <b>Seleccionada: {ref}</b> : null}</p>}

          <div className="buy">
            {desc && <div><b style={{ color: 'var(--ink)' }}>{desc.label}</b>{desc.detail ? <span className="note"> · {desc.detail}</span> : null}</div>}
            {price != null ? (
              <div><span className="price-big num">{money(price)}</span> <span className="note">MXN{pub?.settings.pricesIncludeVat ? ', IVA incluido' : ', más IVA'}</span></div>
            ) : (
              <p className="note">{line ? 'Precio bajo cotización. DSN te responde con precio, disponibilidad y tiempo de entrega.' : missingMsg}</p>
            )}
            <div className="row">
              <div className="qty" aria-label="Cantidad">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Menos"><Icon name="minus" size={16} /></button>
                <input value={qty} inputMode="numeric" aria-label="Cantidad" onChange={(e) => setQty(Math.max(1, Math.min(999, parseInt(e.target.value) || 1)))} />
                <button onClick={() => setQty((q) => Math.min(999, q + 1))} aria-label="Más"><Icon name="plus" size={16} /></button>
              </div>
              <button className="btn" disabled={!line} onClick={() => line && add(line, qty)}><Icon name="plus" />Agregar a cotización</button>
              {price != null && line && <button className="btn btn-cyan" onClick={() => { add(line, qty); router.push('/cotizacion?modo=compra'); }}><Icon name="card" />Comprar</button>}
            </div>
            <div className="row">
              <button className="btn btn-ghost btn-sm" aria-pressed={compare.includes(p.id)} onClick={() => toggleCompare(p.id)}><Icon name="compare" />{compare.includes(p.id) ? 'En el comparador' : 'Comparar'}</button>
              <button className="btn btn-ghost btn-sm" aria-pressed={favs.includes(p.id)} onClick={() => toggleFav(p.id)}><Icon name="heart" />{favs.includes(p.id) ? 'Guardado' : 'Favorito'}</button>
              {wa && <a className="btn btn-ghost btn-sm" target="_blank" rel="noopener" href={waLink(wa, `Hola DSN, me interesa ${desc?.label || p.name}${desc?.detail ? ` (${desc.detail})` : ''}. Cantidad: ${qty}.`)}><Icon name="whatsapp" />WhatsApp</a>}
              {p.doc
                ? <a className="btn btn-ghost btn-sm" href={p.doc.href} target="_blank" rel="noopener"><Icon name="book" />{p.doc.title} (PDF)</a>
                : <Link className="btn btn-ghost btn-sm" href={`/descargas?p=${p.pdf[0]}`}><Icon name="book" />Ver en el catálogo (p. {p.pdf.join(', ')})</Link>}
              <Link className="btn btn-ghost btn-sm" href={`/productos/${p.category}/${p.slug}/ficha${variant ? `?v=${variant}` : ''}`}><Icon name="doc" />Ficha técnica</Link>
            </div>
          </div>
        </div>
      </div>

      {middle}
      {p.groups && (
        <section className="pd-sec" id="puntas">
          <div className="wrap">
            <h2>Cuadro de puntas · 74 referencias</h2>
            <div className="tipgrid">
              {p.groups.map((g) => (
                <div key={g.name} className="tipgroup">
                  <h3>{g.name} <span className="note">({g.items.reduce((s, i) => s + i.codes.length, 0)})</span></h3>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {g.items.map((it) => (
                      <div key={it.codes.join()} className="tiprow" data-hit={it.codes.includes(ref || '')}>
                        <div className="codes">{it.codes.map((c) => <button id={`tip-${c}`} key={c} className="code" aria-pressed={ref === c} onClick={() => setRef(c)}>{c}</button>)}</div>
                        <p style={{ fontSize: '0.9rem' }}>{it.d}</p>
                        <button className="btn btn-sm" disabled={!it.codes.includes(ref || '')} onClick={() => ref && add({ productId: p.id, ref }, qty)}>Cotizar {it.codes.includes(ref || '') ? ref : ''}</button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="pd-sec" id="especificaciones" aria-labelledby="specs">
        <div className="wrap two">
          <div>
            <h2 id="specs">Especificaciones técnicas{v ? ` · ${v.name}` : ''}</h2>
            {specs.length > 0 && <div className="box">
              <table className="spec"><tbody>{specs.map(([k, val]) => <tr key={k}><th scope="row">{k}</th><td>{val}</td></tr>)}</tbody></table>
            </div>}
            {p.specGroups?.map((g) => (
              <div className="box" key={g.title} style={{ marginBottom: 14 }}>
                <h3>{g.title}</h3>
                <table className="spec"><tbody>{g.rows.map(([k, val]) => <tr key={k}><th scope="row">{k}</th><td>{val}</td></tr>)}</tbody></table>
              </div>
            ))}
            <p className="source" style={{ marginTop: 10 }}>Fuente: {sourceLabel(p)}. Unidades como en el original.</p>
          </div>
          <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            {p.tables?.map((t) => (
              <div key={t.title}>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>{t.title}</h3>
                <div className="table-scroll"><table className="grid-table"><thead><tr>{t.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{t.rows.map((r, k) => <tr key={k}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}</tr>)}</tbody></table></div>
              </div>
            ))}
            {p.screen && (
              <div>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>Lo que muestra la pantalla</h3>
                <div className="table-scroll"><table className="grid-table"><thead><tr><th scope="col">Valor</th><th scope="col">Significado</th><th scope="col">Alarma</th></tr></thead><tbody>{p.screen.map((r) => <tr key={r[0]}><th scope="row">{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table></div>
              </div>
            )}
            {p.presentations && (
              <div>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>Presentaciones</h3>
                <div className="table-scroll"><table className="grid-table"><thead><tr><th scope="col">Presentación</th><th scope="col">Números y color</th><th scope="col">Empaque</th></tr></thead>
                  <tbody>{p.presentations.map((x) => <tr key={x.id}><th scope="row">{x.name}</th><td>{x.numbers.map((n, k) => `No. ${n} (${x.colors[k]})`).join(' · ')}</td><td>{x.box}</td></tr>)}</tbody></table></div>
              </div>
            )}
            {(p.included.length > 0 || p.optional.length > 0 || p.shown.length > 0) && (
              <div className="box">
                <h3>Contenido y accesorios</h3>
                {p.included.length > 0 && <><p className="flag ok" style={{ marginBottom: 6 }}>Incluido según el catálogo</p><ul className="bul" style={{ marginBottom: 12 }}>{p.included.map((x) => <li key={x}>{x}</li>)}</ul></>}
                {p.optional.length > 0 && <><p className="flag" style={{ marginBottom: 6 }}>Opcional</p><ul className="bul" style={{ marginBottom: 12 }}>{p.optional.map((x) => <li key={x}>{x}</li>)}</ul></>}
                {p.shown.length > 0 && <><p className="flag warn" style={{ marginBottom: 6 }}>Solo ilustrado en el catálogo</p><ul className="bul">{p.shown.map((x) => <li key={x}>{x}</li>)}</ul><p className="note" style={{ marginTop: 8 }}>Aparecen en las fotografías, pero el catálogo no indica si vienen incluidos. Confírmalo al cotizar.</p></>}
              </div>
            )}
            {(p.notes.length > 0 || p.pending.length > 0) && (
              <div className="box">
                <h3>Notas del catálogo</h3>
                <ul className="bul">{p.notes.map((n) => <li key={n}>{n}</li>)}</ul>
                {p.pending.length > 0 && <><p className="flag warn" style={{ margin: '12px 0 6px' }}>Pendiente de confirmar con el fabricante</p><ul className="bul">{p.pending.map((n) => <li key={n}>{n}</li>)}</ul></>}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
