'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { liteRefs, lp } from '@/lib/cart';
import { searchRefs } from '@/lib/search';
import { Icon } from './Icon';

export function SearchResults({ q, onPick, active }: { q: string; onPick?: () => void; active?: number }) {
  const res = useMemo(() => (q.trim() ? searchRefs(liteRefs as any, q, 10) : []), [q]);
  if (!q.trim()) return null;
  if (!res.length) return <p className="empty">Sin coincidencias para «{q}». Prueba con el nombre del equipo, un código de punta (P50L-S) o una especialidad.</p>;
  return (
    <ul className="results" role="listbox" aria-label="Resultados">
      {res.map((r, i) => {
        const p = lp(r.product);
        return (
          <li key={r.id}>
            <a href={r.href} className="result" role="option" aria-selected={i === active} onClick={onPick} data-href={r.href}>
              <span className="ph">{p?.img ? <img src={p.img} alt="" width={48} height={48} loading="lazy" /> : null}</span>
              <span><b>{r.label}</b><span>{r.sub}</span></span>
              <em>{r.type === 'producto' ? 'Equipo' : r.type}</em>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    input.current?.focus();
    const prev = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; prev?.focus?.(); };
  }, []);
  useEffect(() => setActive(0), [q]);
  const onKey = (e: React.KeyboardEvent) => {
    const items = box.current?.querySelectorAll<HTMLAnchorElement>('.result') || [];
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(items.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter' && items[active]) { e.preventDefault(); router.push(items[active].dataset.href!); onClose(); }
    else if (e.key === 'Tab') { // keep focus inside
      const f = box.current?.querySelectorAll<HTMLElement>('input,a,button'); if (!f?.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  return (
    <div className="search-pop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="search-card" role="dialog" aria-modal="true" aria-label="Buscar en el catálogo" ref={box} onKeyDown={onKey}>
        <div className="search-field">
          <Icon name="search" />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Equipo, modelo, código de punta o especialidad" aria-label="Buscar" autoComplete="off" spellCheck={false} />
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label="Cerrar búsqueda"><Icon name="close" /></button>
        </div>
        <SearchResults q={q} onPick={onClose} active={active} />
        {!q && <p className="empty">Ejemplos: <b>Helios 680</b>, <b>P50L-S</b>, <b>NanoPix-M 1.5</b>, <b>escáner intraoral</b>, <b>GP F2</b>.</p>}
      </div>
    </div>
  );
}
