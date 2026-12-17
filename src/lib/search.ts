import type { Ref } from './catalog';

/** Normalizes for matching: removes accents, case, spaces and hyphens, but keeps + ° . so
 *  "E-connect S+" ≠ "E-connect S", "1.5" stays distinct and "48°" still matches "48". */
export function norm(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s\-_/·,]+/g, '');
}
const loose = (s: string) => norm(s).replace(/°/g, '');

export function scoreRef(r: Ref, q: string): number {
  const nq = norm(q), lq = loose(q);
  if (!nq) return 0;
  let best = 0;
  for (const t of [r.label, ...r.terms]) {
    const nt = norm(t), lt = loose(t);
    if (nt === nq) best = Math.max(best, 100);
    else if (lt === lq) best = Math.max(best, 92);
    else if (nt.startsWith(nq) || lt.startsWith(lq)) {
      // "e-connect s" must not rank "e-connect s+" above itself: penalize leftover chars
      best = Math.max(best, 80 - Math.min(20, lt.length - lq.length));
    } else if (lt.includes(lq)) best = Math.max(best, 55);
  }
  if (!best) {
    const hay = loose([r.label, r.sub, ...r.terms].join(' '));
    const words = q.split(/\s+/).filter(Boolean).map(loose);
    if (words.length && words.every((w) => hay.includes(w))) best = 30;
  }
  if (best && best < 100 && r.type === 'producto') best += 3;
  return best;
}

export function searchRefs(all: Ref[], q: string, limit = 12) {
  return all.map((r) => ({ r, s: scoreRef(r, q) })).filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.r.label.length - b.r.label.length).slice(0, limit).map((x) => x.r);
}
