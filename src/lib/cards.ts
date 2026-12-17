import { accentOf, getCategory, mainImage, productHref, type Product } from './catalog';
import type { CardData } from '@/components/ProductCard';

export function toCard(p: Product): CardData {
  const m = mainImage(p);
  return {
    id: p.id, name: p.name, href: productHref(p), img: m.src, imgW: m.w, imgH: m.h, tone: accentOf(p),
    category: getCategory(p.category)!.short, sub: p.subcategory, kind: p.kindLabel, tagline: p.tagline, summary: p.summary,
    highlights: p.highlights, alt: p.gallery[0]?.thumb, photos: p.images.length + p.gallery.length, hasVariants: Boolean(p.variants.length || p.presentations || p.groups || p.options),
  };
}
