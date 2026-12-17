'use client';
import { useCallback, useEffect, useState } from 'react';

/** URL query state without useSearchParams, so pages keep their full server-rendered HTML.
 *  Reads the query after hydration and writes with history.replaceState (shareable URLs). */
export function useQuery() {
  const [params, setParams] = useState<URLSearchParams>(() => new URLSearchParams());
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = () => setParams(new URLSearchParams(window.location.search));
    read(); setReady(true);
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);
  const update = useCallback((patch: Record<string, string | null | undefined>) => {
    const n = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) (v ? n.set(k, v) : n.delete(k));
    const s = n.toString();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${s ? `?${s}` : ''}`);
    setParams(n);
  }, []);
  return { params, update, ready };
}
