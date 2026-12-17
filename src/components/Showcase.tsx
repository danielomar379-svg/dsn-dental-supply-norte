'use client';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

export type ShowItem = { src: string; w: number; h: number; alt: string; caption?: string };

/** Full-bleed, scroll-snapped strip of large images with progress, arrows, drag and keyboard. */
export function Showcase({ items, label }: { items: ShowItem[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  const [prog, setProg] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const on = () => {
      const max = el.scrollWidth - el.clientWidth; setProg(max > 0 ? el.scrollLeft / max : 1);
      const kids = [...el.children] as HTMLElement[]; const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0, d = Infinity; kids.forEach((c, i) => { const m = c.offsetLeft + c.offsetWidth / 2; if (Math.abs(m - mid) < d) { d = Math.abs(m - mid); best = i; } });
      setK(best);
    };
    on(); el.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on);
    // drag to scroll with a mouse
    let x0 = 0, s0 = 0, down = false, moved = false;
    const pd = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = el.scrollLeft; el.classList.add('dragging'); };
    const pm = (e: PointerEvent) => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) moved = true; el.scrollLeft = s0 - dx; };
    const pu = () => { if (!down) return; down = false; el.classList.remove('dragging'); go(nearest()); };
    const nearest = () => { const kids = [...el.children] as HTMLElement[]; const mid = el.scrollLeft + el.clientWidth / 2; let b = 0, d = Infinity; kids.forEach((c, i) => { const m = c.offsetLeft + c.offsetWidth / 2; if (Math.abs(m - mid) < d) { d = Math.abs(m - mid); b = i; } }); return b; };
    const clk = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); } };
    el.addEventListener('pointerdown', pd); window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu); el.addEventListener('click', clk, true);
    return () => { el.removeEventListener('scroll', on); window.removeEventListener('resize', on); el.removeEventListener('pointerdown', pd); window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); el.removeEventListener('click', clk, true); };
  }, []); // eslint-disable-line
  const go = (i: number) => {
    const el = ref.current; if (!el) return; const c = el.children[Math.max(0, Math.min(items.length - 1, i))] as HTMLElement; if (!c) return;
    el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  return (
    <div className="show" role="region" aria-roledescription="carrusel" aria-label={label}>
      <div className="show-track" ref={ref} tabIndex={0} onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(k + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(k - 1); } }}>
        {items.map((it, i) => (
          <figure key={it.src} className="show-item" data-on={i === k} style={{ aspectRatio: `${it.w} / ${it.h}` }}>
            <img src={it.src} alt={it.alt} width={it.w} height={it.h} loading="lazy" draggable={false} />
            {it.caption && <figcaption>{it.caption}</figcaption>}
          </figure>
        ))}
      </div>
      <div className="wrap show-bar">
        <div className="show-prog" aria-hidden="true"><i style={{ transform: `scaleX(${Math.max(0.04, prog)})` }} /></div>
        <span className="num show-n" aria-live="polite">{String(k + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
        <button className="btn btn-ghost btn-icon" onClick={() => go(k - 1)} disabled={k === 0} aria-label="Anterior"><Icon name="left" /></button>
        <button className="btn btn-ghost btn-icon" onClick={() => go(k + 1)} disabled={k === items.length - 1} aria-label="Siguiente"><Icon name="right" /></button>
      </div>
    </div>
  );
}
