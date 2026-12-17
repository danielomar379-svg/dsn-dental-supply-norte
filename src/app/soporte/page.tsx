import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactChannels } from '@/components/ContactChannels';

export const metadata: Metadata = { title: 'Soporte técnico', description: 'Soporte de DSN Dental Supply Norte para equipos EIGHTEETH: documentación, consultas técnicas y seguimiento de solicitudes.', alternates: { canonical: '/soporte' } };

export default function Page() {
  return (
    <div className="wrap two" style={{ padding: '48px var(--gutter) 96px', alignItems: 'start' }}>
      <div style={{ display: 'grid', gap: 18 }}>
        <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)' }}>Soporte técnico</h1>
        <p style={{ color: 'var(--muted)', maxWidth: '58ch' }}>Si ya tienes un equipo EIGHTEETH o estás por elegir uno, DSN te ayuda con la configuración, los accesorios compatibles y la documentación.</p>
        <div className="box" style={{ display: 'grid', gap: 10 }}>
          <h2 style={{ fontSize: '1.1rem' }}>Antes de escribirnos</h2>
          <ul className="bul">
            <li>Ten a la mano el modelo exacto (por ejemplo, E-connect S+ o NanoPix-M 1.5) y, si aplica, el código de la punta o accesorio.</li>
            <li>Consulta la ficha del equipo y la página del catálogo en <Link className="link" href="/descargas">Catálogo y descargas</Link>.</li>
            <li>Si ya enviaste una solicitud, conserva tu folio (DSN-C o DSN-P) para dar seguimiento.</li>
          </ul>
        </div>
        <div className="box" style={{ display: 'grid', gap: 10 }}>
          <h2 style={{ fontSize: '1.1rem' }}>Manuales y garantía</h2>
          <p className="note">El catálogo no incluye manuales de usuario ni condiciones de garantía. Pídelos a DSN indicando el modelo; te los enviamos con tu cotización.</p>
        </div>
      </div>
      <div className="box" style={{ display: 'grid', gap: 12 }}>
        <h2 style={{ fontSize: '1.2rem' }}>Contactar a soporte</h2>
        <ContactChannels topic="soporte técnico para un equipo EIGHTEETH" />
      </div>
    </div>
  );
}
