import type { Cbct, CImg, CItem } from '@/lib/catalog';
import { Stagger } from './motion';
import { Icon } from './Icon';

/** Picture that opens full size in a new tab, so small screenshots can be read. */
function Pic({ img, alt, className }: { img: CImg; alt: string; className?: string }) {
  return (
    <a className={`cb-pic ${className || ''}`} href={img.src} target="_blank" rel="noopener" aria-label={`${alt}, abrir imagen completa`}>
      <img src={img.src} alt={alt} width={img.w} height={img.h} loading="lazy" decoding="async" />
      <span className="cb-zoom" aria-hidden="true"><Icon name="zoom" size={16} /></span>
    </a>
  );
}

/** Acquisition times band: CBCT · Panorámica · Cefalometría. */
export function CbctTimes({ times, title }: { times: Cbct['times']; title?: string }) {
  return (
    <div className="cb-times">
      {title && <p className="cb-times-k">{title}</p>}
      <dl>
        {times.map(([v, l]) => {
          const m = v.match(/^(.*?)\s*s$/);
          return <div key={l}><dt>{l}</dt><dd className="num">{m ? <>{m[1]}<i>s</i></> : v}</dd></div>;
        })}
      </dl>
    </div>
  );
}

export function CbctFov({ fov, note }: { fov: Cbct['fov']; note: string }) {
  return (
    <>
      <p className="cb-lead">{note}</p>
      <Stagger className="cb-fov">
        {fov.map((f) => (
          <article key={f.size} className="cb-fov-card" data-glow>
            <img src={f.img!.src} alt={`Cráneo con el campo de visión de ${f.size} resaltado`} width={f.img!.w} height={f.img!.h} loading="lazy" />
            <div><b className="num">{f.size}</b><h3>{f.t}</h3><p>{f.d}</p></div>
          </article>
        ))}
      </Stagger>
    </>
  );
}

export function CbctCapture({ capture, positioning }: { capture: CItem[]; positioning: Cbct['positioning'] }) {
  return (
    <div className="cb-cap">
      <ol className="cb-list">
        {capture.map((c, i) => (
          <li key={c.t}>
            <span className="num">{String(i + 1).padStart(2, '0')}</span>
            <div><h3>{c.t}</h3><p>{c.d}</p>{c.img && <Pic img={c.img} alt={`${c.t} en el software del FinScan F350`} className="cb-inline" />}</div>
          </li>
        ))}
      </ol>
      <figure className="cb-pos">
        <Pic img={positioning.img} alt="FinScan F350 con un paciente de pie y otro en silla de ruedas" />
        <figcaption><b>{positioning.lead}</b> {positioning.d}</figcaption>
      </figure>
    </div>
  );
}

export function CbctQuality({ quality, pano, ceph }: { quality: CItem[]; pano: CItem; ceph: Cbct['ceph'] }) {
  return (
    <div className="cb-q">
      <Stagger as="ul" className="cb-q-list">
        {quality.map((q) => (
          <li key={q.t}><Pic img={q.img!} alt={`${q.t}: comparación de imágenes`} /><div><h3>{q.t}</h3><p>{q.d}</p></div></li>
        ))}
      </Stagger>
      <div className="cb-q-2d">
        <figure><Pic img={pano.img!} alt="Imagen panorámica tomada con el FinScan F350" /><figcaption><h3>{pano.t}</h3><p>{pano.d}</p></figcaption></figure>
        <figure>
          <div className="cb-ceph">{ceph.imgs.map((c) => <Pic key={c.src} img={c} alt={c.alt || ceph.t} />)}</div>
          <figcaption><h3>{ceph.t}</h3><p>{ceph.d}</p></figcaption>
        </figure>
      </div>
    </div>
  );
}

export function CbctGrid({ items, label }: { items: CItem[]; label: string }) {
  return (
    <Stagger className="cb-grid">
      {items.map((v) => (
        <article key={v.t} className="cb-card" data-glow>
          {v.img && <Pic img={v.img} alt={`${label}: ${v.t}`} />}
          <div className="cb-card-b"><h3>{v.t}</h3><p>{v.d}</p></div>
        </article>
      ))}
    </Stagger>
  );
}

export function CbctImplant({ implant }: { implant: Cbct['implant'] }) {
  const [a, b, wide] = implant.tools;
  return (
    <div className="cb-imp">
      <div className="cb-imp-tools">
        {[a, b].map((t) => <figure key={t.t}><Pic img={t.img!} alt={t.t} /><figcaption><h3>{t.t}</h3><p>{t.d}</p></figcaption></figure>)}
        <figure className="wide"><Pic img={wide.img!} alt={wide.t} /><figcaption><h3>{wide.t}</h3><p>{wide.d}</p></figcaption></figure>
      </div>
      <Stagger as="ol" className="cb-steps">
        {implant.steps.map((s, i) => (
          <li key={s.t}>
            <span className="num">{String(i + 1).padStart(2, '0')}</span>
            <div><h3>{s.t}</h3><p>{s.d}</p></div>
            <Pic img={s.img!} alt={`Paso ${i + 1}, ${s.t.toLowerCase()}, en el software`} />
          </li>
        ))}
      </Stagger>
    </div>
  );
}

export function CbctCloud({ cloud }: { cloud: Cbct['cloud'] }) {
  return (
    <div className="cb-cloud">
      <div>
        <Stagger className="cb-cloud-items">
          {cloud.items.map((c) => <div key={c.t}><h3>{c.t}</h3><p>{c.d}</p></div>)}
        </Stagger>
        <h3 className="cb-sub">Análisis con inteligencia artificial</h3>
        <div className="cb-ai">
          {cloud.ai.map((c) => <figure key={c.t}><Pic img={c.img!} alt={c.t} /><figcaption><h3>{c.t}</h3><p>{c.d}</p></figcaption></figure>)}
        </div>
      </div>
      <aside className="cb-support">
        <p className="cb-support-k">Soporte posventa</p>
        <b className="num">24<i>/</i>7</b>
        <p>Asistencia profesional todo el año.</p>
        <ul>{cloud.support.map((s) => <li key={s}><Icon name="check" size={16} />{s}</li>)}</ul>
      </aside>
    </div>
  );
}

export function CbctPlans({ plans }: { plans: CImg }) {
  return (
    <figure className="cb-plans">
      <Pic img={plans} alt="Planos del FinScan F350, vista superior y vista lateral con medidas en milímetros" />
      <figcaption>Vista superior y vista lateral, medidas en milímetros.</figcaption>
    </figure>
  );
}
