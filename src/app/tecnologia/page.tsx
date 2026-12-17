import type { Metadata } from 'next';
import Link from 'next/link';
import { getProduct, productHref, mainImage, accentOf } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Tecnología EIGHTEETH', description: 'Las tecnologías que documenta el Catálogo EIGHTEETH 2026: ASW, M-TECH, NanoAI, AED, óptica APO y más, con los equipos que las incorporan.', alternates: { canonical: '/tecnologia' } };

const ARTS = [
  { t: 'ASW · Onda Senoidal Adaptativa', d: 'Tecnología exclusiva de EIGHTEETH que, junto con la medición multifrecuencia, busca mayor precisión y resistencia a la interferencia al localizar el ápice. El FindPex suma un chip de IA de respuesta en tiempo real y tres niveles de sensibilidad.', ids: ['findpex'], src: 'Catálogo, página 4' },
  { t: 'Función de conexión', d: 'El endomotor y el localizador trabajan juntos: arranque y parada automáticos cuando la lima entra al conducto, retroceso apical al llegar a la longitud establecida y ralentización apical para proteger la unión cemento-dentinaria.', ids: ['e-connect', 'e-pex', 'e-connect-s', 'e-connect-s-plus'], src: 'Catálogo, páginas 5, 9, 10 y 11' },
  { t: 'M-TECH', d: 'Posicionamiento del sensor con alineación de doble eje, detección de microdistancias y monitoreo del ángulo en pantalla. Funciona entre la unidad portátil HyperLight-M y los sensores NanoPix-M (o NanoPix con la funda M-TECH). El fabricante reporta hasta 99.8 % de éxito en una exposición según un estudio interno.', ids: ['hyperlight-m', 'nanopix-m'], src: 'Catálogo, páginas 34, 35, 39 y 40' },
  { t: 'NanoAI', d: 'Reconocimiento con un clic de cuatro estructuras (pulpa, esmalte, dentina y nivel óseo), diez hallazgos y la posición dental sobre la radiografía, con informes visuales para explicar el tratamiento al paciente. Es un apoyo; el diagnóstico es del profesional.', ids: ['nanopix', 'nanopix-m'], src: 'Catálogo, páginas 36 y 39' },
  { t: 'AED y yoduro de cesio', d: 'Detección automática de la exposición compatible con equipos de rayos X de CA y CC, sensor CMOS APS y centellador de yoduro de cesio para imágenes de alta definición con dosis bajas.', ids: ['nanopix', 'nanopix-e-1-3', 'nanopix-m'], src: 'Catálogo, páginas 36, 38 y 40' },
  { t: 'Óptica apocromática APO', d: 'Corrige la refracción de la luz roja, amarilla y azul para colores fieles. En Acuvision X se combina con base estéreo de 24 mm, cambiador de seis pasos y objetivo de enfoque variable VaroF™.', ids: ['acuvision-x'], src: 'Catálogo, páginas 46 y 47' },
  { t: 'Escaneo sin calibración', d: 'Helios 500 y Helios 680 calibran precisión y color de forma automática. El 680 proyecta luz estructurada LED, escanea a 30 fps y captura color de 24 bits.', ids: ['helios-500', 'helios-680'], src: 'Catálogo, páginas 41 a 45' },
  { t: 'Trayectoria óptica de 48°', d: 'Las lupas Brilliance 48° Pro desvían la trayectoria óptica 48 grados hacia abajo para que la espalda y el cuello se mantengan erguidos durante el trabajo.', ids: ['brilliance-48-pro'], src: 'Catálogo, página 53' },
];

export default function Page() {
  return (
    <div className="wrap" style={{ paddingBottom: 96 }}>
      <div className="cat-hero">
        <h1>Tecnología</h1>
        <p>Lo que el catálogo documenta sobre cada tecnología, con los equipos que la incorporan. Sin cifras fuera del catálogo.</p>
      </div>
      <div style={{ display: 'grid', gap: 18 }}>
        {ARTS.map((a) => (
          <article key={a.t} className="box" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 20, alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: 10 }}>
              <h2 style={{ fontSize: '1.4rem' }}>{a.t}</h2>
              <p style={{ color: 'var(--muted)', maxWidth: '70ch' }}>{a.d}</p>
              <div className="chips">{a.ids.map((id) => { const p = getProduct(id)!; return <Link key={id} className="chip" href={productHref(p)}>{p.name}</Link>; })}</div>
              <span className="source">{a.src}</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {a.ids.slice(0, 2).map((id) => { const p = getProduct(id)!; const m = mainImage(p); return <img key={id} src={m.src} alt="" width={110} height={110} loading="lazy" style={{ width: 110, height: 110, objectFit: 'cover', borderRadius: 14, background: accentOf(p) }} />; })}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
