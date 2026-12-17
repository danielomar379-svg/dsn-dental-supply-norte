import lite from '@/data/lite.json';

export type LiteProduct = {
  id: string; name: string; category: string; tagline: string; aliases: string[]; img: string; variantsLabel?: string;
  variants: { id: string; name: string }[];
  presentations?: { id: string; name: string; numbers: string[]; colors: string[]; box: string }[];
  options?: { id: string; label: string; values: string[] }[];
  groups?: { name: string; codes: string[] }[];
  files?: { code: string; line: string; lineName: string; label: string }[];
};
/** A file (lima) reference in the cart: `línea:código`, because the catalog repeats a few codes across lines. */
export const fileRef = (line: string, code: string) => `${line}:${code}`;
export const liteProducts = lite.products as LiteProduct[];
export const liteRefs = lite.refs as { id: string; type: string; label: string; sub: string; product: string; variant?: string; href: string; terms: string[] }[];
export const lp = (id: string) => liteProducts.find((p) => p.id === id);

/** What the browser stores. Everything shown or sent is rebuilt from the catalog by `describe`. */
export type CartLine = { productId: string; variant?: string; ref?: string; opts?: Record<string, string>; qty: number };

export function lineKey(l: Omit<CartLine, 'qty'>) {
  const o = l.opts ? Object.keys(l.opts).sort().map((k) => `${k}=${l.opts![k]}`).join('&') : '';
  return [l.productId, l.variant || '', l.ref || '', o].join('|');
}

/** Price key: the most specific thing that can carry a price (reference, variant, or the product). */
export function priceKeyOf(l: Omit<CartLine, 'qty'>) {
  if (l.ref) return `${l.productId}:${l.ref}`;
  if (l.variant) return `${l.productId}:${l.variant}`;
  return l.productId;
}

export type Described = { key: string; refKey: string; priceKey: string; productId: string; label: string; detail: string | null; img: string; href: string };

export function describe(l: Omit<CartLine, 'qty'>): Described | null {
  const p = lp(l.productId);
  if (!p) return null;
  const parts: string[] = [];
  let label = p.name;
  let href = `/productos/${p.category}/${p.id}`;
  if (l.ref && p.files) {
    const f = p.files.find((x) => fileRef(x.line, x.code) === l.ref);
    if (!f) return null;
    label = f.label;
    parts.push(`${f.lineName} · Código ${f.code}`);
    href += `?lima=${encodeURIComponent(f.code)}&linea=${f.line}#limas`;
  } else if (l.ref) {
    const g = p.groups?.find((g) => g.codes.includes(l.ref!));
    if (!g) return null;
    label = `Punta ${l.ref}`;
    parts.push(`Puntas ultrasónicas · ${g.name}`);
    href += `?ref=${encodeURIComponent(l.ref)}`;
  } else if (l.variant) {
    const v = p.variants.find((x) => x.id === l.variant);
    const pr = p.presentations?.find((x) => x.id === l.variant);
    if (!v && !pr) return null;
    if (v) label = v.name.toLowerCase().startsWith(p.name.toLowerCase().split(/[\s&/]/)[0]) ? v.name : `${p.name} · ${v.name}`;
    if (pr) { label = `${p.aliases[1] || p.name} ${pr.name}`; parts.push(`${p.name} · ${pr.box}`); }
    href += `?v=${encodeURIComponent(l.variant)}`;
  } else if (p.variants.length && !p.options) {
    // a family page without a chosen variant is still quotable as the family
    parts.push(`${p.variantsLabel || 'Modelo'} por definir`);
  }
  if (l.opts) {
    for (const [k, val] of Object.entries(l.opts)) {
      if (k === 'numero') {
        const pr = p.presentations?.find((x) => x.id === l.variant);
        if (!pr?.numbers.includes(val)) return null;
        const color = pr.colors[pr.numbers.indexOf(val)];
        parts.push(`No. ${val}${color ? ` (${color})` : ''}`);
        continue;
      }
      const o = p.options?.find((x) => x.id === k);
      if (!o || !o.values.includes(val)) return null;
      parts.push(`${o.label}: ${val}`);
    }
  }
  return { key: lineKey(l), refKey: lineKey(l), priceKey: priceKeyOf(l), productId: p.id, label, detail: parts.join(' · ') || null, img: p.img, href };
}

export const money = (n: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);
