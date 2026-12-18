import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ProductView } from '@/components/ProductView';
import { ProductCard, SeenMarker } from '@/components/ProductCard';
import { Icon } from '@/components/Icon';
import { SectionNav, Stagger } from '@/components/motion';
import { Showcase } from '@/components/Showcase';
import { LimasExplorer } from '@/components/Limas';
import { ConeChart } from '@/components/Cones';
import { FlowTimeline, PpsPanel } from '@/components/SideLab';
import { StoryBlockView } from '@/components/Story';
import { CbctTimes, CbctFov, CbctCapture, CbctQuality, CbctGrid, CbctImplant, CbctCloud, CbctPlans } from '@/components/Cbct';
import { products, getProduct, getCategory, accentOf, mainImage, productHref, productsIn } from '@/lib/catalog';
import { toCard } from '@/lib/cards';
import { abs } from '@/lib/site';

export const dynamicParams = false;
export function generateStaticParams() { return products.map((p) => ({ categoria: p.category, modelo: p.slug })); }

type Params = { params: Promise<{ categoria: string; modelo: string }> };
async function load(params: Params['params']) {
  const { categoria, modelo } = await params;
  const p = getProduct(modelo);
  return p && p.category === categoria ? p : null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await load(params);
  if (!p) return {};
  const m = mainImage(p);
  return { title: { absolute: p.seoTitle }, description: p.seoDescription, alternates: { canonical: productHref(p) },
    openGraph: { title: p.name, description: p.seoDescription, images: [{ url: m.src, width: m.w, height: m.h, alt: p.alt }] } };
}

const ICONS = ['spark', 'layers', 'shield', 'check', 'zoom', 'dot'];

export default async function Ficha({ params }: Params) {
  const p = await load(params);
  if (!p) notFound();
  const cat = getCategory(p.category)!;
  const related = [...p.related.map((id) => getProduct(id)!).filter(Boolean),
    ...productsIn(p.category).filter((x) => x.id !== p.id && x.subcategory === p.subcategory && !p.related.includes(x.id))].slice(0, 4);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.summary, brand: { '@type': 'Brand', name: 'EIGHTEETH' },
      category: `${cat.name} > ${p.subcategory}`, image: p.images.map((i) => abs(i.src)), url: abs(productHref(p)),
      additionalProperty: p.specs.slice(0, 12).map(([name, value]) => ({ '@type': 'PropertyValue', name, value })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: abs('/') }, { '@type': 'ListItem', position: 2, name: 'Productos', item: abs('/productos') },
      { '@type': 'ListItem', position: 3, name: cat.name, item: abs(`/productos/${cat.slug}`) }, { '@type': 'ListItem', position: 4, name: p.name, item: abs(productHref(p)) }] },
  ];
  const nav = [
    { id: 'resumen', label: 'Resumen' },
    ...(p.gallery.length ? [{ id: 'galeria', label: 'Galería' }] : []),
    ...(p.limas ? [{ id: 'limas', label: 'Limas y medidas' }] : []),
    ...(p.id === 'conos-gutapercha' ? [{ id: 'medidas', label: 'Medidas y colores' }] : []),
    ...(p.flow ? [{ id: 'flujo', label: 'Una sola visita' }] : []),
    ...(p.cycles ? [{ id: 'ciclos', label: 'Ciclos y pruebas' }] : []),
    ...(p.modes ? [{ id: 'modos', label: 'Modos de impresión' }] : []),
    ...(p.pps ? [{ id: 'pps', label: 'Cápsulas PPS' }] : []),
    ...(p.story ? p.story.map((b) => ({ id: b.id, label: b.nav })) : []),
    ...(p.cbct ? [{ id: 'campos', label: 'Tiempos y FOV' }, { id: 'captura', label: 'Captura' }, { id: 'imagen', label: 'Calidad de imagen' }, { id: 'software', label: 'Software' }, { id: 'implantes', label: 'Implantes' }, { id: 'ecloud', label: 'eCloud y soporte' }] : []),
    ...(p.features.length ? [{ id: 'caracteristicas', label: p.cbct ? 'Modalidades' : 'Características' }] : []),
    ...(p.groups ? [{ id: 'puntas', label: 'Cuadro de puntas' }] : []),
    { id: 'especificaciones', label: 'Especificaciones' },
    { id: 'documentacion', label: 'Documentación' },
    ...(related.length ? [{ id: 'relacionados', label: 'Relacionados' }] : []),
  ];
  const limaCount = p.limas ? p.limas.lines.reduce((s, L) => s + L.refs.length, 0) : 0;
  return (
    <>
      <SeenMarker id={p.id} />
              <ProductView p={p} tone={accentOf(p)} categoryName={cat.name} middle={<>
      <SectionNav items={nav} />
      {p.gallery.length > 0 && (
        <section className="pd-sec pd-show" id="galeria" aria-labelledby="gal">
          <div className="wrap sec-head">
            <div>
              <span className="eyebrow">Galería</span>
              <h2 id="gal">{p.name}, en detalle</h2>
            </div>
            <p>Fotografías de producto del fabricante EIGHTEETH. Arrastra, desliza o usa las flechas.</p>
          </div>
          <Showcase label={`Galería de ${p.name}`} items={p.gallery.map((g, k) => ({ src: g.src, w: g.w, h: g.h, alt: `${p.name}, fotografía ${k + 1} del fabricante` }))} />
        </section>
      )}

      {p.limas && (
        <section className="pd-sec" id="limas" aria-labelledby="lim">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <span className="eyebrow">Catálogo de limas</span>
                <h2 id="lim">Cada línea, con su medida</h2>
              </div>
              <p>{p.limas.lines.length} líneas E-FLEX y {limaCount} referencias con código, calibre, conicidad y longitud, tal como aparecen en el catálogo de limas. Agrega a tu cotización la medida exacta que necesitas.</p>
            </div>
            <LimasExplorer data={p.limas} productId={p.id} />
          </div>
        </section>
      )}

      {p.flow && (
        <section className="pd-sec" id="flujo" aria-labelledby="flu">
          <div className="wrap">
            <div className="sec-head">
              <div><span className="eyebrow">Flujo digital</span><h2 id="flu">{p.flow.title}</h2></div>
              <p>Del escaneo a la restauración fotocurada en el consultorio, en cuatro pasos.</p>
            </div>
            <FlowTimeline flow={p.flow} />
          </div>
        </section>
      )}

      {p.cycles && (
        <section className="pd-sec" id="ciclos" aria-labelledby="cic">
          <div className="wrap">
            <div className="sec-head">
              <div><span className="eyebrow">Esterilización</span><h2 id="cic">{p.cycles.rows.length} ciclos de esterilización y {p.cycles.tests.length} pruebas</h2></div>
              <p>El vacío mecánico extrae el aire frío de la cámara y el vapor saturado esteriliza la carga combinando temperatura, presión y tiempo.</p>
            </div>
            <div className="cyc">
              <div className="table-scroll"><table className="cyc-table">
                <thead><tr><th scope="col">Ciclo</th><th scope="col">Tipo</th><th scope="col">Duración total aprox.</th><th scope="col">Carga indicada</th></tr></thead>
                <tbody>{p.cycles.rows.map(([c, t, d, l]) => <tr key={c}><th scope="row" className="num">{c}</th><td><span className={`cyc-type t-${t.toLowerCase()}`}>Tipo {t}</span></td><td className="num cyc-d">{d}</td><td>{l}</td></tr>)}</tbody>
              </table></div>
              <div className="cyc-band">
                <div><b>Programas</b><ul>{p.cycles.programs.map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div><b>Pruebas</b><ul>{p.cycles.tests.map((x) => <li key={x}>{x}</li>)}</ul></div>
              </div>
              <div className="cyc-foot">
                <p className="note">{p.cycles.note}</p>
                <div className="box cyc-drain"><h3>Drenaje</h3><p>{p.cycles.drain}</p></div>
              </div>
            </div>
          </div>
        </section>
      )}

      {p.modes && (
        <section className="pd-sec" id="modos" aria-labelledby="mod">
          <div className="wrap">
            <div className="sec-head">
              <div><span className="eyebrow">Impresión y curado en un solo equipo</span><h2 id="mod">Dos modos de impresión intercambiables</h2></div>
              <p>Las aplicaciones dependen del software, los materiales y los procesos validados.</p>
            </div>
            <Stagger className="modes">
              {p.modes.map((m) => (
                <article key={m.t} className="mode-card" data-glow>
                  <div className="mode-pic"><img src={m.img} alt={`SideLab P1 en ${m.t.toLowerCase()}`} loading="lazy" /></div>
                  <div className="mode-body"><h3>{m.t}</h3><p>{m.d}</p></div>
                </article>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {p.pps && (
        <section className="pd-sec" id="pps" aria-labelledby="ppsh">
          <div className="wrap">
            <div className="sec-head">
              <div><span className="eyebrow">Consumible</span><h2 id="ppsh">{p.pps.title}</h2></div>
              <p><Link className="link" href="/productos/impresiones-digitales/capsulas-pps">Cotizar cápsulas PPS por tono <Icon name="arrow" size={16} /></Link></p>
            </div>
            <PpsPanel pps={p.pps} />
          </div>
        </section>
      )}

      {p.id === 'conos-gutapercha' && p.presentations && (
        <section className="pd-sec" id="medidas" aria-labelledby="med">
          <div className="wrap">
            <div className="sec-head">
              <div><span className="eyebrow">Catálogo de conos de gutapercha</span><h2 id="med">Cada medida, con su conicidad y su color</h2></div>
              <p>{p.presentations.length} presentaciones y {p.presentations.reduce((s, x) => s + x.numbers.length, 0)} medidas, con la codificación de color ISO y la cantidad por caja del catálogo.</p>
            </div>
            <ConeChart productId={p.id} presentations={p.presentations} />
          </div>
        </section>
      )}


      {p.story?.map((b) => <StoryBlockView key={b.id} b={b} />)}
      {p.cbct && (<>
        <section className="pd-sec" id="campos" aria-labelledby="cbt">
          <div className="wrap">
            <div className="sec-head">
              <div><span className="eyebrow">Modalidades y cobertura</span><h2 id="cbt">Captura CBCT desde 9 segundos</h2></div>
              <p>Tres modalidades en un solo equipo, con tres campos de visión para ajustar el estudio a la zona de interés.</p>
            </div>
            <CbctTimes times={p.cbct.times} title="Tiempos de captura" />
            <h3 className="cb-h3">Campos de visión (FOV)</h3>
            <CbctFov fov={p.cbct.fov} note={p.cbct.fovNote} />
          </div>
        </section>
        <section className="pd-sec" id="captura" aria-labelledby="cbc">
          <div className="wrap">
            <div className="sec-head"><div><span className="eyebrow">Adquisición y ergonomía</span><h2 id="cbc">Tecnología de captura y posicionamiento flexible</h2></div></div>
            <CbctCapture capture={p.cbct.capture} positioning={p.cbct.positioning} />
          </div>
        </section>
        <section className="pd-sec cb-dark" id="imagen" aria-labelledby="cbq">
          <div className="wrap">
            <div className="sec-head"><div><span className="eyebrow">Calidad de imagen</span><h2 id="cbq">Procesamiento avanzado e imagen 2D</h2></div><p>Toca una imagen para verla completa.</p></div>
            <CbctQuality quality={p.cbct.quality} pano={p.cbct.pano} ceph={p.cbct.ceph} />
          </div>
        </section>
        <section className="pd-sec" id="software" aria-labelledby="cbs">
          <div className="wrap">
            <div className="sec-head"><div><span className="eyebrow">Software de visualización</span><h2 id="cbs">Modos de visualización y herramientas de análisis</h2></div></div>
            <CbctGrid items={p.cbct.viz} label="Software del FinScan F350" />
          </div>
        </section>
        <section className="pd-sec cb-dark" id="implantes" aria-labelledby="cbi">
          <div className="wrap">
            <div className="sec-head"><div><span className="eyebrow">Implantología</span><h2 id="cbi">Planificación de implantes en cinco pasos</h2></div></div>
            <CbctImplant implant={p.cbct.implant} />
          </div>
        </section>
        <section className="pd-sec" id="ecloud" aria-labelledby="cbe">
          <div className="wrap">
            <div className="sec-head"><div><span className="eyebrow">Plataforma digital</span><h2 id="cbe">eCloud para consultar y compartir estudios</h2></div></div>
            <CbctCloud cloud={p.cbct.cloud} />
            <h3 className="cb-h3">Planos de instalación</h3>
            <CbctPlans plans={p.cbct.plans} />
          </div>
        </section>
      </>)}

      {p.features.length > 0 && (
        <section className="pd-sec" id="caracteristicas" aria-labelledby="car">
          <div className="wrap">
            <div className="sec-head">
              <div><span className="eyebrow">{p.cbct ? 'Tres en uno' : 'Características'}</span><h2 id="car">{p.cbct ? 'Tres modalidades, un solo equipo' : `Lo que distingue a ${p.name}`}</h2></div>
            </div>
            <Stagger className="feats">
              {p.features.map((f, i) => (
                <article key={f.t} className="feat-item" data-glow><span className="feat-n num">{String(i + 1).padStart(2, '0')}</span><Icon name={ICONS[i % ICONS.length]} /><h3>{f.t}</h3><p>{f.d}</p></article>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {p.hotspots && (
        <section className="pd-sec dark" aria-labelledby="hot">
          <div className="wrap two" style={{ alignItems: 'start' }}>
            <div>
              <h2 id="hot">Componentes rotulados en el catálogo</h2>
              <p className="muted" style={{ marginBottom: 18 }}>Los nombres y funciones de esta lista vienen de la descripción general del equipo (catálogo, página 49).</p>
              <ol style={{ margin: 0, paddingLeft: 22, display: 'grid', gap: 10 }}>
                {p.hotspots.map(([n, d]) => <li key={n}><b>{n}</b><span style={{ color: 'rgba(255,255,255,0.7)' }}> · {d}</span></li>)}
              </ol>
            </div>
            <img src={p.images.find((i) => i.role === 'overview')?.src} alt="Descripción general de controles de Acuvision X, página 49 del catálogo" width={540} height={730} loading="lazy" style={{ borderRadius: 'var(--r-lg)', background: '#fff' }} />
          </div>
        </section>
      )}

      {p.technologies.length > 0 && (
        <section className="pd-sec" aria-labelledby="tec">
          <div className="wrap">
            <h2 id="tec">Tecnología incorporada</h2>
            <div className="chips">{p.technologies.map((t) => <Link key={t} className="chip" href={`/productos?tec=${encodeURIComponent(t)}`}>{t}</Link>)}</div>
            <p className="note" style={{ marginTop: 12 }}>Cada tecnología enlaza a los demás equipos del catálogo que la mencionan. <Link className="link" href="/tecnologia">Leer sobre las tecnologías EIGHTEETH</Link></p>
          </div>
        </section>
      )}

        </>} />
      

      <section className="pd-sec" id="documentacion" aria-labelledby="docs">
        <div className="wrap two">
          <div>
            <h2 id="docs">Documentación</h2>
            <div style={{ display: 'grid', gap: 10 }}>
              <Link className="btn btn-ghost" style={{ justifyContent: 'flex-start' }} href={`${productHref(p)}/ficha`}><Icon name="doc" />Resumen técnico del catálogo (PDF imprimible)</Link>
              {p.doc ? (
                <a className="btn btn-ghost" style={{ justifyContent: 'flex-start' }} href={p.doc.href} target="_blank" rel="noopener"><Icon name="download" />{p.doc.title} en PDF</a>
              ) : (<>
                <Link className="btn btn-ghost" style={{ justifyContent: 'flex-start' }} href={`/descargas?p=${p.pdf[0]}`}><Icon name="book" />Abrir en el visor del catálogo · página {p.pdf[0]}</Link>
                <a className="btn btn-ghost" style={{ justifyContent: 'flex-start' }} href={`/documentos/catalogo-eighteeth-2026.pdf#page=${p.pdf[0]}`} target="_blank" rel="noopener"><Icon name="download" />Catálogo original en PDF</a>
              </>)}
              {p.coneDoc && <a className="btn btn-ghost" style={{ justifyContent: 'flex-start' }} href={p.coneDoc.href} target="_blank" rel="noopener"><Icon name="download" />{p.coneDoc.title} en PDF</a>}
            </div>
            <p className="note" style={{ marginTop: 10 }}>El manual de usuario y las certificaciones no vienen en el catálogo. Pídelos a DSN al cotizar.</p>
          </div>
          <div className="box" style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
            <h3>Cotización para tu consultorio</h3>
            <p className="note">Agrega {p.name} a tu selección con la variante y cantidad que necesitas. La solicitud llega a DSN con el producto ya identificado.</p>
            <Link className="btn" href="#main"><Icon name="plus" />Elegir y agregar</Link>
            <Link className="link" href="/cotizacion">Ir a mi cotización <Icon name="arrow" size={16} /></Link>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="pd-sec" id="relacionados" aria-labelledby="rel">
          <div className="wrap">
            <h2 id="rel">Relacionados</h2>
            <div className="cards">{related.map((r) => <ProductCard key={r.id} p={toCard(r)} />)}</div>
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
