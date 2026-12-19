import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { HeroStage, HeliosDuo, AcuvisionTour, RefFinder, Reveal, Rail, Marquee, LimasTeaser, type Scene, type DuoSide, type TourStep, type LineTeaser } from '@/components/home';
import { Stagger, CountUp } from '@/components/motion';
import { FlowTimeline } from '@/components/SideLab';
import { CbctTimes } from '@/components/Cbct';
import { ProductCard } from '@/components/ProductCard';
import { categories, products, getProduct, mainImage, heroImage, accentOf, productHref, refs, type Product } from '@/lib/catalog';
import { toCard } from '@/lib/cards';
import { getPublicData } from '@/lib/server/store';

export const revalidate = 60;

const img = (id: string, role = 'main') => getProduct(id)!.images.find((i) => i.role === role)!;

const fab = (id: string, n = 0) => { const g = getProduct(id)!.gallery[n] || getProduct(id)!.gallery[0]; return g; };
function scene(id: string, n: number, specialty: string): Scene {
  const p = getProduct(id)!; const i = fab(id, n);
  return { id, name: p.name, specialty, href: productHref(p), img: i.src, w: i.w, h: i.h, tone: accentOf(p), fit: 'cover', note: '' };
}

function duo(p: Product): DuoSide {
  const scan = p.specGroups![0].rows, pc = p.specGroups![1].rows;
  const pick = (rows: [string, string][], keys: string[]) => rows.filter(([k]) => keys.some((x) => k.toLowerCase().startsWith(x.toLowerCase())));
  const m = heroImage(p);
  return {
    id: p.id, name: p.name, href: productHref(p), img: m.src, w: m.w, h: m.h, tone: accentOf(p), summary: p.summary,
    groups: {
      Captura: pick(scan, ['Exactitud', 'Precisión', 'Área de escaneo', 'Campo de escaneo', 'Velocidad', 'Peso', 'Pieza de mano · peso', 'Pieza de mano · dimensión', 'Profundidad']),
      Conectividad: pick(scan, ['Conectividad', 'Método de conexión', 'Rango', 'Capacidad de batería', 'Duración de batería', 'Cantidad de baterías', 'Longitud del cable', 'Tipo de puerto', 'Calibración', 'Modo avanzado', 'Formato de salida', 'Salida de datos']),
      Computadora: pc,
    },
  };
}

export default async function Home() {
  const flags = await getPublicData().then((d) => d.flags).catch(() => ({} as Record<string, { featured: boolean | null; archived: boolean }>));
  const f350 = getProduct('finscan-f350')!; const f350m = mainImage(f350);
  const nano = getProduct('nanomotor')!; const nanom = mainImage(nano);
  const scenes = [
    { id: f350.id, name: f350.name, specialty: 'Tomógrafos · CBCT 3 en 1', href: productHref(f350), img: f350m.src, w: f350m.w, h: f350m.h, tone: accentOf(f350), fit: 'cover' as const, note: '' },
    { id: nano.id, name: nano.name, specialty: 'Endodoncia · Motor sin escobillas', href: productHref(nano), img: nanom.src, w: nanom.w, h: nanom.h, tone: accentOf(nano), fit: 'cover' as const, note: '' },
    scene('acuvision-x', 1, 'Óptica · Microscopio dental'),
    scene('helios-680', 0, 'Impresiones digitales · Escáner intraoral'),
    scene('e-connect-s', 0, 'Endodoncia · Endomotor'),
    scene('hyperlight-g', 0, 'Rayos X · Unidad portátil'),
    scene('e-sanit', 0, 'Equipos grandes · Esterilizador'),
  ];
  const ef = getProduct('e-style-e-flex')!;
  const TONES: Record<string, string> = { eflex: '#c96a77', blue: '#4a63b8', gold: '#b68a2e', mini: '#b95a93', one: '#5d6f86', rec: '#a9963f', rt: '#c2643a', s: '#3f9a86' };
  const lines: LineTeaser[] = ef.limas!.lines.map((L) => {
    const ph = L.photos.find((x) => x.role === 'blister') || L.photos[0];
    const lens = [...new Set(L.refs.map((r) => r.length).filter((x): x is number => x != null))].sort((a, b) => a - b);
    return { id: L.id, name: L.name, count: L.refs.length, lengths: lens.length ? `${lens.join(' · ')} mm` : '—', photo: ph.src, w: ph.w, h: ph.h, color: TONES[L.id] };
  });
  const limaCount = ef.limas!.lines.reduce((s, L) => s + L.refs.length, 0);
  const ac = getProduct('acuvision-x')!;
  const steps: TourStep[] = [
    { title: 'Vista general', text: 'Microscopio dental con óptica apocromática, brazo de equilibrio Float-Free™ y video Full HD integrado.', bullets: ['Base estéreo de 24 mm', 'Distancia de trabajo de 190 a 460 mm', 'Brazo con alcance total ≥1600 mm'], img: img('acuvision-x', 'front').src, w: img('acuvision-x', 'front').w, h: img('acuvision-x', 'front').h, source: 'Catálogo, páginas 46 y 50' },
    { title: 'Óptica apocromática APO', text: 'Corrección de la luz roja, amarilla y azul con lentes de vidrio óptico de alta transparencia y recubrimiento multicapa.', bullets: ['Cambiador de 6 pasos, relación 1:9', '2.6× · 3.9× · 6.3× · 9.8× · 15.7× · 23.5×', 'Oculares de 12.5×, objetivo VaroF™'], img: img('acuvision-x', 'optics').src, w: img('acuvision-x', 'optics').w, h: img('acuvision-x', 'optics').h, source: 'Catálogo, página 47' },
    { title: 'Iluminación LED multimodo', text: 'Más de 100 000 lux, temperatura de color superior a 5500 K y CRI mayor a 90, con cinco modos de luz.', bullets: ['Luz real que retarda el curado de resina', 'Filtros verde, blanco y naranja', 'Modo antirreflejos con luz polarizada'], img: img('acuvision-x', 'head').src, w: img('acuvision-x', 'head').w, h: img('acuvision-x', 'head').h, source: 'Catálogo, páginas 46 y 48' },
    { title: 'Controles y ergonomía', text: 'Perillas de amortiguación y equilibrio, tubo binocular inclinable de 0 a 210° y pantalla LCD central.', bullets: ['Botón de foto y video en la manija', 'Función de péndulo dentro de ±25°', 'Inclinación ±60° y rotación vertical 330°'], img: img('acuvision-x', 'overview').src, w: img('acuvision-x', 'overview').w, h: img('acuvision-x', 'overview').h, source: 'Catálogo, páginas 48 y 49' },
    { title: 'Cuatro formas de instalarlo', text: 'Base móvil de serie y montaje en pared, techo o fijación al suelo como opción.', bullets: ['Base en estrella de 640 × 640 mm', 'Techo: 0.6 a 1.6 m · Pared: 0.2 a 0.8 m', 'Fijación al suelo: altura 1.67 m'], img: img('acuvision-x', 'mounting').src, w: img('acuvision-x', 'mounting').w, h: img('acuvision-x', 'mounting').h, source: 'Catálogo, páginas 49 y 50' },
  ];
  const featured = products.filter((p) => !flags[p.id]?.archived && (flags[p.id]?.featured ?? p.featured));
  const totalRefs = refs.filter((r) => r.type !== 'producto').length;
  const bentoOrder = ['endodoncia-restauracion', 'impresiones-digitales', 'rayos-x', 'optica', 'implantes-cirugia', 'equipos-grandes', 'tomografia'];
  // Covers named in the brief; portrait shots are shown whole (contain) on their own matte tone.
  const tileCover: Record<string, [string, number]> = { 'endodoncia-restauracion': ['e-connect', 0], 'impresiones-digitales': ['helios-500', 0], 'rayos-x': ['hyperlight', 1], optica: ['brilliance', 0], 'implantes-cirugia': ['motorsurg', 0], 'equipos-grandes': ['e-sanit', 0], tomografia: ['finscan-f350', -1] };

  return (
    <>
      <section className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="wrap hero-in">
          <div className="hero-copy">
            <span className="chapter"><i className="pulse" />Distribuidor autorizado EIGHTEETH</span>
            <h1 className="split"><span><span>La precisión está</span></span><span><span className="accent">en los detalles</span></span></h1>
            <p className="lead">Equipos y consumibles EIGHTEETH para tu consultorio: compara especificaciones, cotiza en minutos o compra en línea.</p>
            <div className="hero-cta">
              <Link href="/productos" className="btn btn-cyan btn-lg">Explorar equipos <Icon name="arrow" /></Link>
              <Link href="/cotizacion" className="btn btn-ghost-dark btn-lg">Solicitar cotización</Link>
            </div>
            <dl className="hero-stats">
              <div><dt>Fichas de producto</dt><dd><CountUp to={products.length} /></dd></div>
              <div><dt>Especialidades</dt><dd><CountUp to={categories.length} /></dd></div>
              <div><dt>Limas con medida</dt><dd><CountUp to={limaCount} /></dd></div>
              <div><dt>Puntas ultrasónicas</dt><dd><CountUp to={74} /></dd></div>
            </dl>
          </div>
          <HeroStage scenes={scenes} />
        </div>
        <Marquee items={products.map((p) => p.name)} />
      </section>

      <section className="sec" aria-labelledby="esp">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">01 · Especialidades</span><h2 id="esp">Todo el catálogo, en siete áreas</h2></div>
            <p>Cada equipo tiene su propia ficha con fotografías, especificaciones técnicas y la página original del catálogo.</p>
          </div>
          <Stagger className="bento">
            {bentoOrder.map((slug) => {
              const c = categories.find((x) => x.slug === slug)!;
              const [cid, n] = tileCover[slug]; const cover = getProduct(cid)!; const m = (n >= 0 && cover.gallery[n]) || mainImage(cover);
              return (
                <Link key={c.slug} href={`/productos/${c.slug}`} className={`tile${slug === 'tomografia' ? ' wide' : ''}`} style={{ ['--tone' as any]: accentOf(cover) }}>
                  <span className="pic"><img src={m.src} alt="" width={m.w} height={m.h} loading="lazy" /></span>
                  <span className="spot" />
                  <span className="cap">
                    <span className="n">{c.n}</span>
                    <h3>{c.name}</h3>
                    <p>{c.blurb}</p>
                    <span className="tile-foot"><span className="count">{c.models} {c.models === 1 ? 'ficha' : 'fichas'}{c.references ? ` · ${c.references} referencias` : ''}</span><span className="go" aria-hidden="true"><Icon name="arrow" size={18} /></span></span>
                  </span>
                </Link>
              );
            })}
          </Stagger>
        </div>
      </section>

      <section className="sec cbh" aria-labelledby="tomo">
        <div className="wrap cbh-in">
          <div className="cbh-copy">
            <span className="eyebrow">02 · Tomógrafos · Nuevo</span>
            <h2 id="tomo">FinScan F350<span>3 en 1</span></h2>
            <p>{f350.summary}</p>
            <ul className="cbh-modes"><li>CBCT en 3D</li><li>Panorámica</li><li>Cefalometría</li></ul>
            <CbctTimes times={f350.cbct!.times} />
            <div className="cbh-cta">
              <Link href={productHref(f350)} className="btn btn-cyan">Conocer el FinScan F350 <Icon name="arrow" /></Link>
              <a href={f350.doc!.href} className="btn btn-ghost-dark" target="_blank" rel="noopener"><Icon name="download" />Información en PDF</a>
            </div>
          </div>
          <figure className="cbh-pic">
            <img src={f350m.src} alt="Tomógrafo dental FinScan F350" width={f350m.w} height={f350m.h} loading="lazy" />
            <div className="cbh-fov" aria-label="Campos de visión">
              {f350.cbct!.fov.map((f) => <span key={f.size}><b className="num">{f.size}</b>{f.t}</span>)}
            </div>
          </figure>
        </div>
      </section>

      <section className="sec cbh cbh-flip" aria-labelledby="nano">
        <div className="wrap cbh-in">
          <figure className="cbh-pic">
            <img src={nanom.src} alt="Motor de endodoncia NanoMotor con contraángulo" width={nanom.w} height={nanom.h} loading="lazy" />
          </figure>
          <div className="cbh-copy">
            <span className="eyebrow">03 · Endodoncia · Nuevo</span>
            <h2 id="nano">NanoMotor<span>sin escobillas</span></h2>
            <p>Una pieza de mano ligera y ergonómica que combina velocidad y torque con menos vibración en el movimiento reciprocante.</p>
            <ul className="cbh-modes"><li>Modo TCA</li><li>Reciprocación ARC</li><li>Conexión FindPex · E-PEX</li></ul>
            <div className="cb-times"><dl>
              <div><dt>Con contraángulo</dt><dd className="num">95<i>g</i></dd></div>
              <div><dt>Velocidad máxima</dt><dd className="num">3000<i>rpm</i></dd></div>
              <div><dt>Torque máximo</dt><dd className="num">5.0<i>N·cm</i></dd></div>
            </dl></div>
            <div className="cbh-cta">
              <Link href={productHref(nano)} className="btn btn-cyan">Conocer el NanoMotor <Icon name="arrow" /></Link>
              <a href={nano.doc!.href} className="btn btn-ghost-dark" target="_blank" rel="noopener"><Icon name="download" />Información en PDF</a>
            </div>
          </div>
        </div>
      </section>

      <section className="sec lt-sec" aria-labelledby="lim">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">04 · Limas NiTi</span><h2 id="lim">{limaCount} limas E-FLEX, cada una con su medida</h2></div>
            <p>Elige la línea y consulta código, calibre, conicidad y longitud. Agrega a tu cotización exactamente la referencia que usas.</p>
          </div>
          <LimasTeaser lines={lines} href={productHref(ef)} />
        </div>
      </section>

      <section className="sec" style={{ background: 'var(--paper)' }} aria-labelledby="scan">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">05 · Impresiones digitales</span><h2 id="scan">Tres formas de escanear</h2></div>
            <p>Helios 500, Helios 680 y el nuevo Helios 700 inalámbrico, lado a lado: captura, conectividad y lo que pide tu computadora.</p>
          </div>
          <HeliosDuo sides={['helios-500', 'helios-680', 'helios-700'].map((id) => duo(getProduct(id)!))} />
          <p style={{ marginTop: 20 }}><Link className="btn btn-ghost" href="/comparar?ids=helios-500,helios-680,helios-700">Abrir en el comparador <Icon name="compare" /></Link></p>
        </div>
      </section>

      <section className="sec flow-sec" aria-labelledby="sl">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">06 · Impresión 3D</span><h2 id="sl">Restauración en una sola visita</h2></div>
            <p>Escanea con Helios, diseña con IA e imprime y fotocura en SideLab P1, la impresora con cámara de curado integrada.</p>
          </div>
          <FlowTimeline flow={getProduct('sidelab-p1')!.flow!} compact />
          <p style={{ marginTop: 24, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link className="btn" href={productHref(getProduct('sidelab-p1')!)}>Conocer SideLab P1 <Icon name="arrow" /></Link>
            <Link className="btn btn-ghost" href={productHref(getProduct('capsulas-pps')!)}>Cápsulas PPS en 5 tonos</Link>
          </p>
        </div>
      </section>

      <section className="sec dark" aria-labelledby="acu">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">07 · Óptica</span><h2 id="acu">Acuvision X, de cerca</h2></div>
            <p>Desplázate para recorrer el microscopio: óptica, iluminación, controles y opciones de montaje, con las fotos y planos del catálogo.</p>
          </div>
          <AcuvisionTour steps={steps} />
          <div style={{ marginTop: 32, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link href={productHref(ac)} className="btn btn-cyan">Ver ficha de Acuvision X <Icon name="arrow" /></Link>
            <Link href="/descargas?p=46" className="btn btn-ghost-dark">Abrir en el catálogo, página 46</Link>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="ref">
        <div className="wrap finder">
          <div style={{ display: 'grid', gap: 16 }}>
            <span className="eyebrow">08 · Buscador</span>
            <h2 id="ref" style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3rem)' }}>Encuentra tu referencia</h2>
            <p style={{ color: 'var(--muted)', maxWidth: '44ch' }}>Escribe un código de punta, una lima o una presentación. El buscador reconoce {totalRefs} referencias del catálogo, además de los {products.length} modelos.</p>
            <ul className="bul" style={{ color: 'var(--muted)' }}>
              <li>74 puntas ultrasónicas UltraMint, de G1 a TC1-SD</li>
              <li>{limaCount} limas E-FLEX por código y medida</li>
              <li>Conos de gutapercha y puntas de papel por conicidad</li>
            </ul>
          </div>
          <RefFinder examples={['P50L-S', 'TC1-SD', 'E-FLEX BLUE 25/04', '6028352', 'GP F2', 'NanoPix-M 1.5']} />
        </div>
      </section>

      <section className="sec-tight" style={{ background: 'var(--paper)' }} aria-labelledby="dest">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="eyebrow">09 · Destacados</span><h2 id="dest">Equipos para ver primero</h2></div>
            <Link href="/productos" className="link">Ver los {products.length} modelos <Icon name="arrow" size={16} /></Link>
          </div>
          <Rail label="Equipos destacados, desplázate horizontalmente">
            {featured.map((p) => <ProductCard key={p.id} p={toCard(p)} />)}
          </Rail>
        </div>
      </section>

      <section className="sec" aria-labelledby="cat">
        <div className="wrap two" style={{ alignItems: 'center' }}>
          <Link href="/descargas" style={{ display: 'block', borderRadius: 'var(--r-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-lift)' }}>
            <img src="/images/brand/gamma.webp" alt="Fotografía de la gama EIGHTEETH, página 3 del catálogo" width={1207} height={825} loading="lazy" />
          </Link>
          <div style={{ display: 'grid', gap: 18 }}>
            <span className="eyebrow">10 · Catálogo</span>
            <h2 id="cat" style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3rem)' }}>Del catálogo a tu consultorio</h2>
            <p style={{ color: 'var(--muted)', maxWidth: '48ch' }}>Consulta el catálogo completo página por página, descarga el PDF original y arma tu selección. Puedes pedir una cotización o, si el equipo tiene precio publicado, comprarlo en línea.</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link href="/descargas" className="btn"><Icon name="book" />Ver el catálogo</Link>
              <a href="/documentos/catalogo-eighteeth-2026.pdf" className="btn btn-ghost" download><Icon name="download" />Descargar PDF (4.4 MB)</a>
              <Link href="/cotizacion" className="btn btn-ghost"><Icon name="cart" />Mi cotización</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
