'use client';
import { useEffect, useRef, useState } from 'react';

const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Staggered entrance: children with `.st` animate in sequence when the container enters the viewport. */
export function Stagger({ children, className = '', as: Tag = 'div', ...rest }: { children: React.ReactNode; className?: string; as?: any; [k: string]: any }) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setIn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    el.querySelectorAll<HTMLElement>(':scope > *').forEach((c, i) => c.style.setProperty('--i', String(Math.min(i, 12))));
    if (reduced()) { setIn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setIn(true); io.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`stagger ${inView ? 'in' : ''} ${className}`} {...rest}>{children}</Tag>;
}

/** Counts up to a real number from the catalog once visible. */
export function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    const el = ref.current; if (!el || reduced()) return;
    setN(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now(), dur = 1400;
      const tick = (t: number) => { const k = Math.min(1, (t - t0) / dur); setN(Math.round(to * (1 - Math.pow(1 - k, 4)))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref} className="num">{n}{suffix}</span>;
}

/** Thin progress bar for page scroll. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const h = document.documentElement; const k = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
      ref.current?.style.setProperty('transform', `scaleX(${k})`);
    }); };
    on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);
  return <div className="scroll-progress" ref={ref} aria-hidden="true" />;
}

/** Pointer-follow glow for any element with [data-glow]. */
export function Glow() {
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const on = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-glow], .tile, .card'); if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', `${e.clientX - r.left}px`); t.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', on, { passive: true });
    return () => document.removeEventListener('pointermove', on);
  }, []);
  return null;
}

/** Sticky in-page navigation with scroll spy. */
export function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [on, setOn] = useState(items[0]?.id);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setOn(e.target.id); }, { rootMargin: '-35% 0px -60% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);
  useEffect(() => {
    const a = bar.current?.querySelector<HTMLElement>(`a[href="#${on}"]`);
    if (a && bar.current) { bar.current.style.setProperty('--ix', `${a.offsetLeft}px`); bar.current.style.setProperty('--iw', `${a.offsetWidth}px`);
      const sc = bar.current.parentElement!; if (a.offsetLeft < sc.scrollLeft || a.offsetLeft + a.offsetWidth > sc.scrollLeft + sc.clientWidth) sc.scrollTo({ left: a.offsetLeft - 16, behavior: reduced() ? 'auto' : 'smooth' }); }
  }, [on]);
  if (items.length < 2) return null;
  return (
    <nav className="secnav" aria-label="Secciones de la ficha">
      <div className="wrap secnav-scroll">
        <div className="secnav-in" ref={bar}>
          {items.map((i) => <a key={i.id} href={`#${i.id}`} aria-current={on === i.id ? 'true' : undefined}>{i.label}</a>)}
          <span className="secnav-ink" aria-hidden="true" />
        </div>
      </div>
    </nav>
  );
}
