import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="wrap" style={{ padding: '96px var(--gutter)', display: 'grid', gap: 16, justifyItems: 'start' }}>
      <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.4rem)' }}>No encontramos esta página</h1>
      <p style={{ color: 'var(--muted)' }}>Puede que el enlace haya cambiado. Busca el equipo en el catálogo o vuelve al inicio.</p>
      <div style={{ display: 'flex', gap: 10 }}><Link className="btn" href="/productos">Ir al catálogo</Link><Link className="btn btn-ghost" href="/">Inicio</Link></div>
    </div>
  );
}
