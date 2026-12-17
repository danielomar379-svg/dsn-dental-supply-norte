import { products, categories } from './catalog';
import { toCard } from './cards';
import { norm } from './search';
import type { ExplorerItem } from '@/components/Explorer';

export function explorerItems(): ExplorerItem[] {
  return products.map((p) => ({
    ...toCard(p), catSlug: p.category, techs: p.technologies, kindId: p.kind,
    terms: norm([p.name, ...p.aliases, p.tagline, p.subcategory, p.summary, ...p.highlights, ...p.technologies, ...p.features.map((f) => f.t), ...p.variants.map((v) => v.name)].join(' ')),
  }));
}
export const explorerCats = () => categories.map((c) => ({ slug: c.slug, name: c.name }));
