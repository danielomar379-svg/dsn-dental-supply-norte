import data from '@/data/catalog.json';
import accentsJson from '../../data-source/accents.json';

export type Spec = [string, string];
export type Feature = { t: string; d: string };
export type Img = { src: string; w: number; h: number; pdfPage: number; box: number[]; role: string };
export type Variant = { id: string; name: string; note?: string; specs?: Spec[] };
export type Presentation = { id: string; name: string; numbers: string[]; colors: string[]; box: string };
export type Option = { id: string; label: string; values: string[] };
export type TipGroup = { name: string; items: { codes: string[]; d: string }[] };
export type Table = { title: string; head: string[]; rows: string[][] };
export type Product = {
  id: string; slug: string; name: string; brand: string; category: string; subcategory: string;
  kind: 'equipo' | 'accesorio' | 'consumible'; kindLabel: string; tagline: string; summary: string;
  pdf: number[]; folios: string; family?: string; featured?: boolean;
  highlights: string[]; features: Feature[]; technologies: string[]; specs: Spec[];
  specGroups?: { title: string; rows: Spec[] }[]; tables?: Table[]; screen?: string[][];
  hotspots?: string[][]; variants: Variant[]; variantsLabel?: string; presentations?: Presentation[];
  options?: Option[]; groups?: TipGroup[]; included: string[]; optional: string[]; shown: string[];
  notes: string[]; pending: string[]; related: string[]; aliases: string[];
  images: Img[]; alt: string; seoTitle: string; seoDescription: string;
};
export type Category = {
  slug: string; n: string; name: string; short: string; cover: string; accent: string; blurb: string;
  models: number; indexEntries: number; references: number; subcategories: string[];
};
export type Ref = { id: string; type: string; label: string; sub: string; product: string; variant?: string; href: string; terms: string[] };

export const categories = data.categories as Category[];
export const products = data.products as unknown as Product[];
export const refs = data.refs as Ref[];
export const catalogPages = data.catalogPages;
const accents = accentsJson as Record<string, string>;

export const getProduct = (id: string) => products.find((p) => p.id === id);
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const productHref = (p: Product) => `/productos/${p.category}/${p.slug}`;
export const accentOf = (p: Product) => accents[p.id] || '#C9D2DC';
export const mainImage = (p: Product) => p.images.find((i) => i.role === 'main') || p.images[0];
export const productsIn = (slug: string) => products.filter((p) => p.category === slug);

/** Is a hex color dark? Used to pick text color over a product's matte tone. */
export function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140;
}

/** Spec rows for a product, merged with the selected variant's own rows. */
export function specsFor(p: Product, variantId?: string): Spec[] {
  const v = p.variants.find((x) => x.id === variantId);
  if (!v?.specs) return p.specs;
  const labels = new Set(v.specs.map((s) => s[0]));
  return [...v.specs, ...p.specs.filter((s) => !labels.has(s[0]))];
}

export const tipCodes = () => (getProduct('puntas-ultrasonicas')?.groups || []).flatMap((g) => g.items.flatMap((i) => i.codes.map((c) => ({ code: c, group: g.name, d: i.d }))));
