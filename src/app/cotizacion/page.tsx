import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Checkout } from './Checkout';

export const metadata: Metadata = { title: 'Mi cotización', description: 'Revisa tu selección de equipos EIGHTEETH y envía una solicitud de cotización o compra a DSN Dental Supply Norte.', robots: { index: false } };

export default function Page() {
  return (
    <div className="wrap" style={{ paddingBottom: 96 }}>
      <div className="cat-hero">
        <h1>Mi cotización</h1>
        <p>Revisa cantidades y variantes. Envía una solicitud de cotización o compra en línea los artículos con precio publicado.</p>
      </div>
      <Suspense fallback={<div className="skel" style={{ height: 400 }} />}><Checkout /></Suspense>
    </div>
  );
}
