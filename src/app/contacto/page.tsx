import type { Metadata } from 'next';
import { ContactChannels } from '@/components/ContactChannels';

export const metadata: Metadata = { title: 'Contacto', description: 'Contacta a DSN Dental Supply Norte para cotizaciones, asesoría o demostraciones de equipos EIGHTEETH.', alternates: { canonical: '/contacto' } };

export default function Page() {
  return (
    <div className="wrap two" style={{ padding: '48px var(--gutter) 96px', alignItems: 'start' }}>
      <div style={{ display: 'grid', gap: 18 }}>
        <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)' }}>Lleva tu práctica al siguiente nivel</h1>
        <p style={{ color: 'var(--muted)', maxWidth: '52ch' }}>Cotizaciones, asesoría para elegir equipo o una demostración: cuéntanos qué necesitas. Si ya sabes qué equipos te interesan, agrégalos a tu cotización y envíala con un solo formulario.</p>
        <ul className="bul">
          <li><b>Cotización:</b> precio, disponibilidad y tiempo de entrega por escrito, con folio.</li>
          <li><b>Asesoría:</b> te ayudamos a comparar modelos y accesorios compatibles.</li>
          <li><b>Demostración:</b> indícalo en los comentarios de tu solicitud.</li>
        </ul>
      </div>
      <div className="box" style={{ display: 'grid', gap: 12 }}>
        <h2 style={{ fontSize: '1.2rem' }}>Canales de contacto</h2>
        <ContactChannels />
      </div>
    </div>
  );
}
