import type { Metadata } from 'next';
import { RequestStatus } from '@/components/RequestStatus';

export const metadata: Metadata = { title: 'Solicitud de cotización', robots: { index: false, follow: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ folio: string }>; searchParams: Promise<{ k?: string }> }) {
  const { folio } = await params; const { k = '' } = await searchParams;
  return (
    <div className="wrap" style={{ padding: '40px var(--gutter) 96px' }}>
      <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBottom: 24 }}>Solicitud de cotización</h1>
      <RequestStatus folio={folio} k={k} />
    </div>
  );
}
