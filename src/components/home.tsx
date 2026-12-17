'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { SearchResults } from './SearchDialog';

/* ───────── Hero: three manual scenes, no autoplay ───────── */
export type Scene = { id: string; name: string; specialty: string; href: string; img: string; w: number; h: number; tone: string; fit: 'cover' | 'contain'; note: string };

export function HeroStage({ scenes }: { scenes: Scene[] }) {
  const [i, setI] = useState(0);
  const touch = useRef<number | null>(null);
  const go = (n: number) => setI((n + scenes.length) % scenes.length);
  const s = scenes[i];
  return (
    <div className="stage" role="region" aria-roledescription="carrusel" aria-label="Equipos destacados"
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); }}>
      <div className="stage-frame" style={{ background: s.tone, transition: 'background-color 420ms ease' }}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); touch.current = null; }}>
        <span className="stage-tag">{s.note}</span>
        {scenes.map((sc, k) => (
          <div key={sc.id} className={`stage-shot ${sc.fit === 'contain' ? 'contain' : ''}`} data-on={k === i} aria-hidden={k !== i}>
            <img src={sc.img} alt={k === i ? `${sc.name}, fotografía del catálogo EIGHTEETH` : ''} width={sc.w} height={sc.h}
              fetchPriority={k === 0 ? 'high' : 'low'} loading={k === 0 ? 'eager' : 'lazy'} />
          </div>
        ))}
      </div>
      <div className="stage-meta">
        <div className="who" aria-live="polite">
          <b>{s.name}</b>
          <span>{s.specialty} · <Link href={s.href} className="link" style={{ color: 'var(--cyan)' }}>Ver equipo <Icon name="arrow" size={16} /></Link></span>
        </div>
        <div className="stage-ctrl">
          <div className="dots">
            {scenes.map((sc, k) => <button key={sc.id} aria-label={`Mostrar ${sc.name}`} aria-current={k === i} onClick={() => go(k)} />)}
          </div>
          <button className="btn btn-ghost-dark btn-icon" onClick={() => go(i - 1)} aria-label="Equipo anterior"><Icon name="left" /></button>
          <button className="btn btn-ghost-dark btn-icon" onClick={() => go(i + 1)} aria-label="Equipo siguiente"><Icon name="right" /></button>
        </div>
      </div>
    </div>
  );
}

/* ───────── Spotlight follows the pointer on bento tiles ───────── */
export function Spotlight() {
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const on = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('.tile'); if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', `${e.clientX - r.left}px`); t.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', on, { passive: true });
    return () => document.removeEventListener('pointermove', on);
  }, []);
  return null;
}

/* ───────── One entrance per container ───────── */
export function Reveal({ children, className = '', as: Tag = 'div' }: { children: React.ReactNode; className?: string; as?: any }) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setIn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setIn(true); io.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`reveal ${inView ? 'in' : ''} ${className}`}>{children}</Tag>;
}

/* ───────── Helios 500 vs 680 ───────── */
export type DuoSide = { id: string; name: string; href: string; img: string; w: number; h: number; tone: string; summary: string; groups: Record<string, [string, string][]> };
export function HeliosDuo({ a, b }: { a: DuoSide; b: DuoSide }) {
  const tabs = ['Captura', 'Conectividad', 'Computadora'];
  const [t, setT] = useState(tabs[0]);
  return (
    <>
      <div className="seg" role="group" aria-label="Aspecto a comparar" style={{ marginBottom: 18 }}>
        {tabs.map((x) => <button key={x} aria-pressed={t === x} onClick={() => setT(x)}>{x === 'Computadora' ? 'Requisitos de la computadora' : x}</button>)}
      </div>
      <div className="duo">
        {[a, b].map((s) => (
          <article key={s.id} className="duo-card" style={{ ['--tone' as any]: s.tone }}>
            <div className="pic"><img src={s.img} alt={`${s.name}, escáner intraoral EIGHTEETH`} width={s.w} height={s.h} loading="lazy" /></div>
            <div className="body">
              <h3>{s.name}</h3>
              <p style={{ color: 'var(--muted)' }}>{s.summary}</p>
              <table className="spec"><tbody>{(s.groups[t] || []).map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
              <Link className="link" href={s.href}>Ver ficha completa <Icon name="arrow" size={16} /></Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

/* ───────── Acuvision X close-up: native scroll, sticky picture, no scroll hijacking ───────── */
export type TourStep = { title: string; text: string; bullets: string[]; img: string; w: number; h: number; source: string };
export function AcuvisionTour({ steps }: { steps: TourStep[] }) {
  const [on, setOn] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setOn(Number((e.target as HTMLElement).dataset.i));
    }, { rootMargin: '-45% 0px -45% 0px' });
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);
  return (
    <div className="tour">
      <div className="tour-stage" aria-hidden="true">
        {steps.map((s, k) => <img key={k} src={s.img} alt="" width={s.w} height={s.h} data-on={k === on} loading={k ? 'lazy' : 'eager'} />)}
      </div>
      <ol className="tour-steps" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {steps.map((s, k) => (
          <li key={k} className="tour-step" data-i={k} ref={(el) => { refs.current[k] = el; }}>
            <div className="tour-mobile-pic"><img src={s.img} alt={s.title} width={s.w} height={s.h} loading="lazy" /></div>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <ul>{s.bullets.map((b) => <li key={b}><Icon name="check" />{b}</li>)}</ul>
            <span className="source" style={{ color: 'rgba(255,255,255,0.55)' }}>{s.source}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ───────── Reference finder ───────── */
export function RefFinder({ examples }: { examples: string[] }) {
  const [q, setQ] = useState('');
  return (
    <div className="finder-box">
      <div className="search-field">
        <Icon name="search" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ej. P50L-S, TC1-SD, GP F2, E-FLEX ONE" aria-label="Buscar referencia" autoComplete="off" spellCheck={false} />
      </div>
      <SearchResults q={q} />
      {!q && (
        <div style={{ padding: 14 }}>
          <p className="note" style={{ marginBottom: 10 }}>Prueba con una de estas referencias del catálogo:</p>
          <div className="chips">{examples.map((e) => <button key={e} className="chip" onClick={() => setQ(e)}>{e}</button>)}</div>
        </div>
      )}
    </div>
  );
}

/* ───────── Horizontal rail with buttons, scroll and touch ───────── */
export function Rail({ children, label }: { children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (d: number) => { const el = ref.current; if (!el) return; el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  return (
    <div className="rail-wrap">
      <div className="rail-nav" style={{ justifyContent: 'flex-end', marginBottom: 12 }}>
        <button className="btn btn-ghost btn-icon" onClick={() => move(-1)} aria-label="Anteriores"><Icon name="left" /></button>
        <button className="btn btn-ghost btn-icon" onClick={() => move(1)} aria-label="Siguientes"><Icon name="right" /></button>
      </div>
      <div className="rail" ref={ref} tabIndex={0} aria-label={label}>{children}</div>
    </div>
  );
}
