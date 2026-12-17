import type { Product } from './catalog';
/** Human label for where a product's data comes from (no catalog data import, safe for client bundles). */
export const sourceLabel = (p: Product) => (p.doc ? `${p.doc.title} (PDF de ${p.doc.pages} páginas)` : `Catálogo EIGHTEETH 2026, página${p.pdf.length > 1 ? 's' : ''} ${p.pdf.join(', ')} del PDF (folios impresos ${p.folios})`) + (p.coneDoc && !p.doc ? `; ${p.coneDoc.title}` : '');
