import type { Metadata } from 'next';
import { Admin } from './Admin';
export const metadata: Metadata = { title: 'Administración', robots: { index: false, follow: false } };
export default function Page() {
  return (
    <div className="wrap" style={{ padding: '40px var(--gutter) 96px', display: 'grid', gap: 20 }}>
      <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)' }}>Administración DSN</h1>
      <Admin />
    </div>
  );
}
