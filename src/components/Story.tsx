import type { CImg, StoryBlock } from '@/lib/catalog';
import { Stagger } from './motion';
import { Icon } from './Icon';

function Pic({ img, alt, className, fit }: { img: CImg; alt: string; className?: string; fit?: 'contain' | 'cover' }) {
  return (
    <a className={`cb-pic ${className || ''}`} href={img.src} target="_blank" rel="noopener" aria-label={`${alt}, abrir imagen completa`}>
      <img src={img.src} alt={alt} width={img.w} height={img.h} loading="lazy" decoding="async" style={fit ? { objectFit: fit } : undefined} />
      <span className="cb-zoom" aria-hidden="true"><Icon name="zoom" size={16} /></span>
    </a>
  );
}

const nn = (i: number) => String(i + 1).padStart(2, '0');

function Head({ eyebrow, title, lead, id }: { eyebrow: string; title: string; lead?: string; id: string }) {
  return (
    <div className="sec-head">
      <div><span className="eyebrow">{eyebrow}</span><h2 id={`${id}-h`}>{title}</h2></div>
      {lead && <p>{lead}</p>}
    </div>
  );
}

/** Renders one presentation-style block of a product page. */
export function StoryBlockView({ b }: { b: StoryBlock }) {
  if (b.type === 'stats') {
    return (
      <section className="pd-sec cb-dark st-stats-sec" id={b.id} aria-label={b.nav}>
        <div className="wrap">
          <Stagger className="st-stats">
            {b.items.map((s) => (
              <div key={s.l}><b className="num">{s.v}</b><h3>{s.l}</h3>{s.d && <p>{s.d}</p>}</div>
            ))}
          </Stagger>
        </div>
      </section>
    );
  }
  if (b.type === 'split') {
    return (
      <section className={`pd-sec${b.dark ? ' cb-dark' : ''}`} id={b.id} aria-labelledby={`${b.id}-h`}>
        <div className={`wrap st-split${b.flip ? ' flip' : ''}`}>
          <figure className={`st-media${b.photo ? ' photo' : ''}`}><Pic img={b.img} alt={b.alt} fit={b.photo ? 'cover' : 'contain'} /></figure>
          <div className="st-body">
            <span className="eyebrow">{b.eyebrow}</span>
            <h2 id={`${b.id}-h`}>{b.title}</h2>
            {b.facts && <dl className="st-facts">{b.facts.map((f) => <div key={f.l}><dt className="num">{f.v}</dt><dd>{f.l}</dd></div>)}</dl>}
            {b.lead && <p className="st-lead">{b.lead}</p>}
            <ol className={`cb-list st-list${b.dense ? ' dense' : ''}`}>
              {b.items.map((it, i) => (
                <li key={it.t}>
                  {it.img ? <img className="st-ico" src={it.img.src} alt="" width={it.img.w} height={it.img.h} loading="lazy" /> : <span className="num">{nn(i)}</span>}
                  <div><h3>{it.t}</h3>{it.d && <p>{it.d}</p>}</div>
                </li>
              ))}
            </ol>
            {b.note && <p className="st-note">{b.note}</p>}
            {b.callout && <div className="st-callout"><b className="num">{b.callout.v}</b><p>{b.callout.d}</p></div>}
          </div>
        </div>
      </section>
    );
  }
  if (b.type === 'steps') {
    return (
      <section className="pd-sec" id={b.id} aria-labelledby={`${b.id}-h`}>
        <div className="wrap">
          <Head eyebrow={b.eyebrow} title={b.title} lead={b.lead} id={b.id} />
          <Stagger className="st-steps">
            {b.steps.map((s, i) => (
              <figure key={s.t}>
                <Pic img={s.img!} alt={`Paso ${i + 1}: ${s.t}`} />
                <figcaption><span className="num">{nn(i)}</span><div><h3>{s.t}</h3><p>{s.d}</p></div></figcaption>
              </figure>
            ))}
          </Stagger>
        </div>
      </section>
    );
  }
  if (b.type === 'cards') {
    return (
      <section className={`pd-sec${b.dark ? ' cb-dark' : ''}`} id={b.id} aria-labelledby={`${b.id}-h`}>
        <div className="wrap">
          <Head eyebrow={b.eyebrow} title={b.title} lead={b.lead} id={b.id} />
          <Stagger className={`st-cards${b.round ? ' round' : ''}`} style={{ ['--cols' as string]: String(b.cols || b.items.length), ...(b.ratio ? { ['--ratio' as string]: b.ratio } : {}) }}>
            {b.items.map((c) => (
              <article key={c.t}>
                {c.img && <figure><Pic img={c.img} alt={c.alt || c.t} fit="contain" />{c.tag && <figcaption className="num">{c.tag}</figcaption>}</figure>}
                <h3>{c.t}</h3>
                {c.d && <p>{c.d}</p>}
              </article>
            ))}
          </Stagger>
        </div>
      </section>
    );
  }
  if (b.type === 'table') {
    return (
      <section className={`pd-sec${b.dark ? ' cb-dark' : ''}`} id={b.id} aria-labelledby={`${b.id}-h`}>
        <div className="wrap">
          <Head eyebrow={b.eyebrow} title={b.title} lead={b.lead} id={b.id} />
          <div className="st-tbl-wrap">
            {b.side && (
              <div className="st-tbl-side">
                <h3>{b.side.title}</h3>
                <p className="st-lead">{b.side.d}</p>
                {b.side.img && <Pic img={b.side.img} alt={b.side.alt || b.side.title} />}
                <ol className="st-steps-ol">{b.side.items.map((t, i) => <li key={t}><span className="num">{i + 1}</span>{t}</li>)}</ol>
              </div>
            )}
            <div>
              <div className="st-tbl">
                <h3>{b.tableTitle}</h3>
                {b.tableLead && <p>{b.tableLead}</p>}
                <div className="st-tbl-scroll">
                  <table>
                    <thead><tr>{b.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                    <tbody>{b.rows.map((r) => <tr key={r.cells[0]} className={r.tone || ''}>{r.cells.map((c, i) => i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i}>{c}</td>)}</tr>)}</tbody>
                  </table>
                </div>
                {b.note && <p className="st-tbl-note">{b.note}</p>}
              </div>
              {b.foot && <p className="st-tbl-foot">{b.foot}</p>}
            </div>
          </div>
        </div>
      </section>
    );
  }
  if (b.type === 'kit') {
    return (
      <section className="pd-sec" id={b.id} aria-labelledby={`${b.id}-h`}>
        <div className="wrap">
          <div className="st-kit-top">
            <div><span className="eyebrow">{b.eyebrow}</span><h2 id={`${b.id}-h`}>{b.title}</h2><p className="st-lead">{b.lead}</p></div>
            <Pic img={b.img} alt={b.alt} className="st-tray" fit="contain" />
          </div>
          <Stagger as="ul" className="st-parts">
            {b.parts.map((p) => (
              <li key={p.t}>
                <img src={p.img.src} alt={p.t} width={p.img.w} height={p.img.h} loading="lazy" />
                <h3>{p.t}</h3>
                <b className="num"><i>×</i>{p.n}</b>
              </li>
            ))}
          </Stagger>
        </div>
      </section>
    );
  }
  // compare
  return (
    <section className="pd-sec" id={b.id} aria-labelledby={`${b.id}-h`}>
      <div className="wrap">
        <Head eyebrow={b.eyebrow} title={b.title} lead={b.lead} id={b.id} />
        <div className="st-compare">
          <div className="st-cmp-a">
            <h3>{b.a.title}</h3>
            <div className="st-cmp-a-steps">
              {b.a.steps.map((s, i) => (
                <figure key={s.d}><Pic img={s.img} alt={s.d} /><figcaption><b className="num">{nn(i)}</b><p>{s.d}</p></figcaption></figure>
              ))}
            </div>
            <p className="st-cmp-count"><b className="num">{b.a.steps.length}</b> pasos</p>
          </div>
          <div className="st-cmp-b">
            <h3>{b.b.title}</h3>
            <ol>{b.b.steps.map((s, i) => <li key={s}><span className="num">{nn(i)}</span>{s}</li>)}</ol>
            <p className="st-cmp-count"><b className="num">{b.b.steps.length}</b> pasos</p>
          </div>
        </div>
      </div>
    </section>
  );
}
