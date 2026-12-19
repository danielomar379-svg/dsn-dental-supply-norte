import data from '@/data/catalog.json';
import accentsJson from '../../data-source/accents.json';

export type Spec = [string, string];
export type Feature = { t: string; d: string };
export type Img = { src: string; w: number; h: number; pdfPage: number; box: number[] | null; role: string; doc?: string };
export type Flow = { title: string; total: string; note: string; steps: { t: string; sub: string; time: string; img: string; href?: string }[] };
export type Pps = { title: string; sub: string; img: string; claims: string[]; perks: string[]; steps: { t: string; d: string }[]; uses: string; soon: string; stats: [string, string][]; tones: string[]; note: string };
export type CImg = { src: string; w: number; h: number; alt?: string };
export type CItem = { t: string; d: string; img?: CImg };
export type Cbct = {
  times: [string, string][]; fovNote: string; fov: (CItem & { size: string })[]; capture: CItem[];
  positioning: { lead: string; d: string; img: CImg }; quality: CItem[]; pano: CItem; ceph: { t: string; d: string; imgs: CImg[] };
  viz: CItem[]; implant: { tools: CItem[]; steps: CItem[] }; cloud: { items: CItem[]; ai: CItem[]; support: string[] }; plans: CImg;
};
type SB = { id: string; nav: string; eyebrow: string; title: string; lead?: string };
export type StoryBlock =
  | { type: 'stats'; id: string; nav: string; items: { v: string; l: string; d?: string }[] }
  | (SB & { type: 'split'; items: { t: string; d?: string; img?: CImg }[]; img: CImg; alt: string; dark?: boolean; flip?: boolean; photo?: boolean; dense?: boolean; callout?: { v: string; d: string }; facts?: { v: string; l: string }[]; note?: string })
  | (SB & { type: 'cards'; dark?: boolean; cols?: number; round?: boolean; ratio?: string; items: { t: string; d?: string; img?: CImg; tag?: string; alt?: string }[] })
  | (SB & { type: 'steps'; steps: CItem[] })
  | (SB & { type: 'table'; dark?: boolean; side?: { title: string; d: string; items: string[]; img?: CImg; alt?: string }; tableTitle: string; tableLead?: string; head: string[]; rows: { tone?: 'lo' | 'hi'; cells: string[] }[]; note?: string; foot?: string })
  | (SB & { type: 'kit'; lead: string; img: CImg; alt: string; parts: { t: string; n: number; img: CImg }[] })
  | (SB & { type: 'compare'; a: { title: string; steps: { d: string; img: CImg }[] }; b: { title: string; steps: string[] } });
export type Doc = { id: string; title: string; href: string; pages: number };
export type Variant = { id: string; name: string; note?: string; specs?: Spec[] };
export type Presentation = { id: string; name: string; numbers: string[]; colors: string[]; box: string; photo?: string };
export type Option = { id: string; label: string; values: string[] };
export type TipGroup = { name: string; items: { codes: string[]; d: string }[] };
export type FabImg = { src: string; thumb: string; w: number; h: number; set: string };
export type LimaRef = { code: string; text: string; length: number | null; size?: number | string; taper?: string; file?: string; variant?: string; kind: string; check?: string };
export type LimaLine = { id: string; name: string; page: number; refs: LimaRef[]; photos: { src: string; caption: string; role: string; page: number; w: number; h: number }[] };
export type Limas = { source: string; stock: string; pack: string; lines: LimaLine[]; notes: string[] };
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
  images: Img[]; gallery: FabImg[]; doc?: Doc; flow?: Flow; cycles?: { rows: string[][]; programs: string[]; tests: string[]; note: string; drain: string }; pps?: Pps; modes?: { t: string; d: string; img: string }[]; cbct?: Cbct; story?: StoryBlock[]; coneDoc?: { title: string; href: string }; limas?: Limas; alt: string; seoTitle: string; seoDescription: string;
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
/** Wide hero picture: the first manufacturer image, else the catalog photo. */
export const heroImage = (p: Product) => p.gallery[0] ? { src: p.gallery[0].src, w: p.gallery[0].w, h: p.gallery[0].h } : mainImage(p);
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

export { sourceLabel } from './source';
