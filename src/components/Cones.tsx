'use client';
import { useState } from 'react';
import type { Presentation } from '@/lib/catalog';
import { useApp } from './AppState';
import { Icon } from './Icon';

/** ISO colour code as printed in the gutta-percha catalog. */
const ISO: Record<string, { hex: string; ring?: boolean }> = {
  blanco: { hex: '#f3f4f6', ring: true }, amarillo: { hex: '#e8c22a' }, rojo: { hex: '#d8432f' }, azul: { hex: '#2f6fc4' }, verde: { hex: '#3aa655' },
};
const WIDTH: Record<string, number> = { 'gp-002': 5, 'gp-004': 8, 'gp-006': 11, 'gp-f2': 10, 'gp-f3': 11 };
const taperOf = (id: string) => ({ 'gp-002': '.02 (ISO 2%)', 'gp-004': '.04 (4%)', 'gp-006': '.06 (6%)', 'gp-f2': 'F2 Pro Taper Gold', 'gp-f3': 'F3 Pro Taper Gold' } as Record<string, string>)[id] || '';

function Cone({ color, w, n }: { color: string; w: number; n: string }) {
  const c = ISO[color] || { hex: '#999' };
  const h = 150, top = 14, cx = 14;
  return (
    <svg viewBox={`0 0 28 ${h}`} width="28" height={h} aria-hidden="true" className="cone-svg">
      <defs>
        <linearGradient id={`gp-${n}-${w}`} x1="0" x2="1">
          <stop offset="0" stopColor="#b8473b" /><stop offset="0.45" stopColor="#ec8a78" /><stop offset="1" stopColor="#b14236" />
        </linearGradient>
      </defs>
      <rect x={cx - 6} y="0" width="12" height={top} rx="2.5" fill={c.hex} stroke={c.ring ? '#b9c1cb' : 'none'} strokeWidth="1" />
      <path d={`M ${cx - w / 2} ${top} L ${cx + w / 2} ${top} L ${cx + 0.6} ${h - 1} L ${cx - 0.6} ${h - 1} Z`} fill={`url(#gp-${n}-${w})`} />
    </svg>
  );
}

export function ConeChart({ productId, presentations }: { productId: string; presentations: Presentation[] }) {
  const { add } = useApp();
  const [done, setDone] = useState<string | null>(null);
  const pick = (pr: Presentation, n: string) => { add({ productId, variant: pr.id, opts: { numero: n } }); setDone(`${pr.id}:${n}`); setTimeout(() => setDone(null), 1600); };
  return (
    <div className="cones">
      <div className="cones-top">
        <figure className="taper-fig">
          <svg viewBox="0 0 240 300" role="img" aria-label="Diagrama de conicidad: el diámetro de la punta (d1) es el tamaño ISO y la conicidad aumenta de 2% a 4% y 6%">
            <defs><linearGradient id="tp" x1="0" x2="1"><stop offset="0" stopColor="#b8473b" /><stop offset=".5" stopColor="#f0a093" /><stop offset="1" stopColor="#b14236" /></linearGradient></defs>
            <path d="M 40 20 L 100 20 L 72 280 L 68 280 Z" fill="url(#tp)" />
            <path d="M 52 20 L 88 20 L 71 280 L 69 280 Z" fill="#f6d2cb" opacity=".55" />
            {[['6%/0.06', 100, 92], ['4%/0.04', 170, 84], ['ISO 2%/0.02', 230, 78], ['d1', 280, 70]].map(([t, y, x]) => (
              <g key={t as string}>
                <circle cx={x as number} cy={y as number} r="2.6" fill="#0a2445" />
                <line x1={x as number} y1={y as number} x2="232" y2={y as number} stroke="#0a2445" strokeWidth="1" />
                <text x="232" y={(y as number) - 6} textAnchor="end" fontSize="13" fontWeight="650" fill="#0a2445">{t}</text>
              </g>
            ))}
          </svg>
          <figcaption>El diámetro en la punta (d1) corresponde al tamaño ISO; en 0.04 y 0.06 la conicidad es mayor que en los conos ISO 0.02.</figcaption>
        </figure>
        <div className="iso-legend">
          <h3>Código de color ISO</h3>
          <ul>
            {[['15', 'blanco'], ['20', 'amarillo'], ['25', 'rojo'], ['30', 'azul'], ['35', 'verde']].map(([n, c]) => (
              <li key={n}><i style={{ background: ISO[c].hex, boxShadow: ISO[c].ring ? 'inset 0 0 0 1px #b9c1cb' : undefined }} /><b className="num">No. {n}</b><span>{c[0].toUpperCase() + c.slice(1)}</span></li>
            ))}
          </ul>
          <p className="note">Toca un cono para agregar esa medida a tu cotización.</p>
        </div>
      </div>

      <div className="cone-grid">
        {presentations.map((pr) => (
          <article key={pr.id} className="cone-card" data-glow>
            <header>
              {pr.photo && <img src={pr.photo} alt={`Caja de conos de gutapercha ${pr.name}`} width={184} height={126} loading="lazy" />}
              <div>
                <h3>{pr.name}</h3>
                <p className="taper num">Conicidad {taperOf(pr.id)}</p>
                <span className="chip">{pr.box}</span>
              </div>
            </header>
            <div className="cone-row" role="group" aria-label={`Números de ${pr.name}`}>
              {pr.numbers.map((n, k) => {
                const on = done === `${pr.id}:${n}`;
                return (
                  <button key={n} className="cone" data-on={on} onClick={() => pick(pr, n)} aria-label={`Agregar ${pr.name}, número ${n} (${pr.colors[k]}) a la cotización`}>
                    <span className="cone-n num">{n}</span>
                    <Cone color={pr.colors[k]} w={WIDTH[pr.id] || 8} n={n} />
                    <span className="cone-c">{pr.colors[k]}</span>
                    <span className="cone-add">{on ? <><Icon name="check" size={14} />Agregado</> : <><Icon name="plus" size={14} />Cotizar</>}</span>
                  </button>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
