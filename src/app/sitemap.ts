import type { MetadataRoute } from 'next';
import { products, categories, productHref } from '@/lib/catalog';
import { abs } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...['/', '/productos', '/comparar', '/descargas', '/tecnologia', '/soporte', '/nosotros', '/contacto', '/privacidad'].map((u) => ({ url: abs(u), lastModified: now })),
    ...categories.map((c) => ({ url: abs(`/productos/${c.slug}`), lastModified: now })),
    ...products.map((p) => ({ url: abs(productHref(p)), lastModified: now, images: p.images.map((i) => abs(i.src)) })),
  ];
}
