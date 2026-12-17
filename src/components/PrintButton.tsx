'use client';
import { Icon } from './Icon';
export function PrintButton({ label = 'Guardar como PDF o imprimir' }: { label?: string }) {
  return <button className="btn no-print" onClick={() => window.print()}><Icon name="print" />{label}</button>;
}
