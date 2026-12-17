import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Aviso de privacidad', alternates: { canonical: '/privacidad' } };

export default function Page() {
  return (
    <div className="wrap" style={{ maxWidth: 820, padding: '48px var(--gutter) 96px', display: 'grid', gap: 16 }}>
      <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>Aviso de privacidad simplificado</h1>
      <p>DSN Dental Supply Norte es responsable del uso de los datos personales que proporcionas en este sitio.</p>
      <h2 style={{ fontSize: '1.2rem' }}>Qué datos recabamos</h2>
      <p>Nombre, correo electrónico, teléfono, clínica o empresa, especialidad, ciudad y estado; y, en compras, dirección de envío y RFC si solicitas factura. No solicitamos ni debes enviar datos de pacientes.</p>
      <h2 style={{ fontSize: '1.2rem' }}>Para qué los usamos</h2>
      <p>Para responder tus solicitudes de cotización, procesar y entregar tus pedidos, emitir facturas y dar seguimiento comercial a tu solicitud. Los pagos con tarjeta los procesa Mercado Pago; DSN no recibe ni guarda los datos de tu tarjeta.</p>
      <h2 style={{ fontSize: '1.2rem' }}>Tus derechos</h2>
      <p>Puedes solicitar el acceso, rectificación, cancelación u oposición al uso de tus datos escribiendo a DSN por los canales de la página de contacto.</p>
      <p className="alert warn">Texto base preparado para el sitio. DSN debe revisarlo con su asesor legal y completar el domicilio y los datos del responsable antes de la publicación definitiva.</p>
    </div>
  );
}
