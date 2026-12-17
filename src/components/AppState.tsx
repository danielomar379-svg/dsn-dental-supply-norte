'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { describe, lineKey, priceKeyOf, type CartLine } from '@/lib/cart';

type PriceRow = { ref_key: string; price_mxn: number | null; available: boolean };
export type PublicSettings = {
  businessName: string; tagline: string; authorizedDistributor: boolean; whatsapp: string | null; phone: string | null;
  email: string | null; address: string | null; city: string | null; hours: string | null; showVitesa: boolean; pricesIncludeVat: boolean;
};
type PublicData = { settings: PublicSettings; prices: Record<string, PriceRow>; flags: Record<string, { featured: boolean | null; archived: boolean }>; backend: string; payments: boolean };

type Ctx = {
  cart: CartLine[]; add: (l: Omit<CartLine, 'qty'>, qty?: number) => void; setQty: (key: string, qty: number) => void; remove: (key: string) => void; clear: () => void;
  favs: string[]; toggleFav: (id: string) => void;
  compare: string[]; toggleCompare: (id: string) => boolean; clearCompare: () => void;
  history: string[]; seen: (id: string) => void;
  pub: PublicData | null; pubError: boolean; priceOf: (l: Omit<CartLine, 'qty'>) => number | null;
  toast: string | null; say: (m: string) => void;
};
const C = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(C); if (!c) throw new Error('AppState'); return c; };

function load<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }
function save(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }

export function AppState({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [favs, setFavs] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [pub, setPub] = useState<PublicData | null>(null);
  const [pubError, setPubError] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const ready = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Drop lines that no longer exist in the catalog (e.g. after an update).
    setCart(load<CartLine[]>('dsn.cart', []).filter((l) => describe(l)));
    setFavs(load('dsn.favs', [])); setCompare(load('dsn.compare', [])); setHistory(load('dsn.history', []));
    ready.current = true;
    fetch('/api/public').then((r) => (r.ok ? r.json() : Promise.reject())).then(setPub).catch(() => setPubError(true));
    const sync = (e: StorageEvent) => { if (e.key === 'dsn.cart') setCart(load('dsn.cart', [])); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  useEffect(() => { if (ready.current) save('dsn.cart', cart); }, [cart]);
  useEffect(() => { if (ready.current) save('dsn.favs', favs); }, [favs]);
  useEffect(() => { if (ready.current) save('dsn.compare', compare); }, [compare]);
  useEffect(() => { if (ready.current) save('dsn.history', history); }, [history]);

  const say = useCallback((m: string) => { setToast(m); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setToast(null), 3200); }, []);

  const add = useCallback((l: Omit<CartLine, 'qty'>, qty = 1) => {
    const d = describe(l); if (!d) return;
    const key = lineKey(l);
    // identical references merge; anything that differs (variant, presentation, number, option) stays its own line
    setCart((c) => { const i = c.findIndex((x) => lineKey(x) === key); let n: CartLine[]; if (i >= 0) { n = [...c]; n[i] = { ...n[i], qty: Math.min(999, n[i].qty + qty) }; } else n = [...c, { ...l, qty }]; save('dsn.cart', n); return n; });
    say(`${d.label} agregado a tu selección`);
  }, [say]);
  const setQty = useCallback((key: string, qty: number) => setCart((c) => { const n = c.map((x) => (lineKey(x) === key ? { ...x, qty: Math.max(1, Math.min(999, qty || 1)) } : x)); save('dsn.cart', n); return n; }), []);
  const remove = useCallback((key: string) => setCart((c) => { const n = c.filter((x) => lineKey(x) !== key); save('dsn.cart', n); return n; }), []);
  const clear = useCallback(() => { save('dsn.cart', []); setCart([]); }, []);
  const toggleFav = useCallback((id: string) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [id, ...f])), []);
  const toggleCompare = useCallback((id: string) => {
    let ok = true;
    setCompare((c) => { if (c.includes(id)) return c.filter((x) => x !== id); if (c.length >= 4) { ok = false; return c; } return [...c, id]; });
    if (!ok) say('El comparador admite hasta cuatro equipos.');
    return ok;
  }, [say]);
  const clearCompare = useCallback(() => setCompare([]), []);
  const seen = useCallback((id: string) => setHistory((h) => [id, ...h.filter((x) => x !== id)].slice(0, 12)), []);
  const priceOf = useCallback((l: Omit<CartLine, 'qty'>) => {
    const r = pub?.prices[priceKeyOf(l)];
    return r && r.available && r.price_mxn != null ? r.price_mxn : null;
  }, [pub]);

  const value = useMemo(() => ({ cart, add, setQty, remove, clear, favs, toggleFav, compare, toggleCompare, clearCompare, history, seen, pub, pubError, priceOf, toast, say }),
    [cart, add, setQty, remove, clear, favs, toggleFav, compare, toggleCompare, clearCompare, history, seen, pub, pubError, priceOf, toast, say]);
  return (
    <C.Provider value={value}>
      {children}
      <div role="status" aria-live="polite" className="toast-zone">
        {toast ? <div className="toast">{toast}</div> : null}
      </div>
    </C.Provider>
  );
}
