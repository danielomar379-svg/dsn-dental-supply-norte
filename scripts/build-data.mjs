// Builds src/data/catalog.json from the extraction files in data-source/.
// One source of truth for product pages, search, comparator, cart and PDF summaries.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
/** Short content hash so a changed picture always gets a new address (no stale browser or CDN copies). */
const ver = (rel) => { try { return crypto.createHash('sha1').update(fs.readFileSync(path.join(root, 'public', rel))).digest('hex').slice(0, 8); } catch { return '0'; } };
const src = (f) => JSON.parse(fs.readFileSync(path.join(root, 'data-source', f), 'utf8'));

const categories = [
  { slug: 'endodoncia-restauracion', n: '01', name: 'Endodoncia y Restauración', short: 'Endodoncia', cover: 'e-connect-s-plus', accent: '#7FA7B8',
    blurb: 'Localizadores de ápice, endomotores, activadores, obturación 3D, fotocurado, scalers, limas, puntas y consumibles.' },
  { slug: 'rayos-x', n: '02', name: 'Sistemas de Rayos X', short: 'Rayos X', cover: 'hyperlight-g', accent: '#5B7C99',
    blurb: 'Unidades portátiles de rayos X y sensores intraorales NanoPix.' },
  { slug: 'impresiones-digitales', n: '03', name: 'Impresiones Digitales', short: 'Escáneres', cover: 'helios-500', accent: '#B8A48E',
    blurb: 'Escáneres intraorales Helios, kit de cuerpos de escaneo Orion, impresora 3D SideLab P1 y cápsulas PPS para flujo digital.' },
  { slug: 'optica', n: '04', name: 'Óptica', short: 'Óptica', cover: 'brilliance-48-pro', accent: '#C98B5E',
    blurb: 'Microscopios Acuvision X y Acuvision X1, lupas Brilliance y luces quirúrgicas.' },
  { slug: 'implantes-cirugia', n: '05', name: 'Sistemas de Implantes y Cirugía', short: 'Implantes y cirugía', cover: 'motorsurg', accent: '#4F6B82',
    blurb: 'Motor de implantes, anestesia computarizada y micromotor eléctrico.' },
  { slug: 'equipos-grandes', n: '06', name: 'Equipos Grandes', short: 'Esterilización', cover: 'e-sanit', accent: '#8FA595',
    blurb: 'Esterilizador de vapor E-Sanit en 18 L y 23 L.' },
  { slug: 'tomografia', n: '07', name: 'Tomógrafos', short: 'Tomógrafos', cover: 'finscan-f350', accent: '#2E6F7A',
    blurb: 'Tomógrafo dental FinScan F350: CBCT en 3D, panorámica y cefalometría en un solo equipo.' },
];

const indexEntries = { 'endodoncia-restauracion': 20, 'rayos-x': 6, 'impresiones-digitales': 2, 'optica': 6, 'implantes-cirugia': 3, 'equipos-grandes': 1 };

const products = [
  ...src('part1.json'), src('tips.json'), ...src('part2.json'), ...src('part3.json'), ...src('part4.json'), ...src('part5.json'), ...src('part6.json'),
];
const manifest = src('image-manifest.json');
const fab = src('fabricante.json');
const limas = src('limas.json');
// Manufacturer images (eighteeth.com) that repeat advertising figures the catalog does not support are left out.
const skipFab = new Set([]);

const kindLabel = { equipo: 'Equipo', accesorio: 'Accesorio', consumible: 'Consumible' };
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const errors = [];
const seen = new Set();
for (const p of products) {
  if (seen.has(p.id)) errors.push(`duplicate id ${p.id}`);
  seen.add(p.id);
  if (!categories.find((c) => c.slug === p.category)) errors.push(`bad category ${p.id}`);
  p.slug = p.id;
  p.brand = 'EIGHTEETH';
  p.kindLabel = kindLabel[p.kind];
  const imgs = Object.entries(manifest).filter(([k]) => k.startsWith(p.id + '/')).map(([k, v]) => ({
    src: `/images/products/${k}.webp?v=${ver(`images/products/${k}.webp`)}`, w: v.w, h: v.h, pdfPage: v.pdfPage, box: v.box, role: k.split('/')[1], doc: v.doc,
  }));
  imgs.sort((a, b) => (a.role === 'main' ? -1 : b.role === 'main' ? 1 : 0));
  if (!imgs.length) errors.push(`no image ${p.id}`);
  p.images = imgs;
  const keys = Object.keys(fab.images).filter((k) => (fab.map[k] || k) === p.id || (p.id === 'space-fill' && k === 'space') || (p.id === 'puntas-ultrasonicas' && k === 'ultramint'));
  // E-FLEX: E-STYLE first, then lines in catalog order
  if (p.id === 'e-style-e-flex') keys.sort((a, b) => ['estyle','eflex-blue','eflex-gold','eflex-s','eflex-rec','eflex-one','eflex-mini','eflex-rt','eflex-path'].indexOf(a) - ['estyle','eflex-blue','eflex-gold','eflex-s','eflex-rec','eflex-one','eflex-mini','eflex-rt','eflex-path'].indexOf(b));
  p.gallery = keys.flatMap((k) => fab.images[k].filter((i) => !skipFab.has(i.src)).map((i) => ({ ...i, set: k })));
  if (p.id === 'e-style-e-flex') p.limas = limas;
  p.alt = `${p.name}, ${p.tagline.toLowerCase()} EIGHTEETH`;
  for (const k of ['features', 'specs', 'highlights', 'notes', 'pending', 'included', 'optional', 'shown', 'related', 'variants', 'aliases', 'technologies']) p[k] = p[k] || [];
  p.related = p.related.filter((r) => products.find((q) => q.id === r));
  p.seoTitle = `${p.name} · ${p.tagline} | DSN Dental Supply Norte`;
  p.seoDescription = p.summary.slice(0, 158);
}

// Searchable references (products, variants, tip codes, GP/PP presentations)
const refs = [];
for (const p of products) {
  refs.push({ type: 'producto', label: p.name, sub: p.tagline, product: p.id, href: `/productos/${p.category}/${p.slug}`, terms: [p.name, ...p.aliases, p.tagline, p.subcategory, ...(p.technologies || [])] });
  for (const v of p.variants) refs.push({ type: p.variantsLabel || 'Variante', label: v.name, sub: p.name, product: p.id, variant: v.id, href: `/productos/${p.category}/${p.slug}?v=${v.id}`, terms: [v.name, v.id] });
  if (p.groups) for (const g of p.groups) for (const it of g.items) for (const code of it.codes)
    refs.push({ type: 'Punta ultrasónica', label: code, sub: `${g.name} · ${it.d}`, product: p.id, variant: code, href: `/productos/${p.category}/${p.slug}?ref=${encodeURIComponent(code)}`, terms: [code] });
  if (p.limas) for (const L of p.limas.lines) for (const r of L.refs)
    refs.push({ type: 'Lima NiTi', label: r.text.replace(/^EFLEX/, 'E-FLEX'), sub: `Código ${r.code} · ${L.name}`, product: p.id, variant: `lima-${L.id}-${r.code}-${slugify(r.text)}`, href: `/productos/${p.category}/${p.slug}?lima=${r.code}&linea=${L.id}#limas`, terms: [r.code, r.text, r.text.replace(/^EFLEX/, 'E-FLEX')] });
  if (p.presentations) for (const pr of p.presentations)
    refs.push({ type: p.aliases[1] === 'GP' ? 'Gutapercha' : 'Puntas de papel', label: `${p.aliases[1]} ${pr.name}`, sub: `${p.name} · ${pr.box}`, product: p.id, variant: pr.id, href: `/productos/${p.category}/${p.slug}?v=${pr.id}`, terms: [pr.name, `${p.aliases[1]} ${pr.name}`] });
}
// stable ids for refs
const refIds = new Set();
for (const r of refs) { r.id = slugify(`${r.product}-${r.variant || ''}`) || r.product; if (refIds.has(r.id)) errors.push(`dup ref ${r.id}`); refIds.add(r.id); }

for (const c of categories) {
  const ps = products.filter((p) => p.category === c.slug);
  c.models = ps.length;
  c.indexEntries = indexEntries[c.slug];
  c.references = refs.filter((r) => ps.some((p) => p.id === r.product) && r.type !== 'producto').length;
  c.subcategories = [...new Set(ps.map((p) => p.subcategory))];
}

const catalogPages = { total: 61, preliminary: { 1: 'Cubierta y contracubierta', 2: 'Índice visible', 3: 'Fotografía de la gama' }, missingFolios: ['75–82', '93–96'] };

const tipCodes = products.find((p) => p.id === 'puntas-ultrasonicas').groups.flatMap((g) => g.items.flatMap((i) => i.codes));
if (tipCodes.length !== 74 || new Set(tipCodes).size !== 74) errors.push('tip codes != 74');
const files = products.find((p) => p.id === 'e-style-e-flex').variants;
if (files.length !== 10) errors.push('files != 10');

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
const out = { generatedFrom: 'Catálogo EIGHTEETH 2026 (61 páginas)', categories, products, refs, catalogPages };
fs.writeFileSync(path.join(root, 'src/data/catalog.json'), JSON.stringify(out));
// Lite catalog for the browser: enough for search, cart labels and thumbnails.
const lite = {
  products: products.map((p) => ({ id: p.id, name: p.name, category: p.category, tagline: p.tagline, aliases: p.aliases,
    img: (p.images[0] || {}).src, variantsLabel: p.variantsLabel, variants: p.variants.map((v) => ({ id: v.id, name: v.name })),
    presentations: p.presentations || undefined, options: p.options || undefined,
    groups: p.groups ? p.groups.map((g) => ({ name: g.name, codes: g.items.flatMap((i) => i.codes) })) : undefined,
    files: p.limas ? p.limas.lines.flatMap((L) => L.refs.map((r) => ({ code: r.code, line: L.id, lineName: L.name, label: r.text.replace(/^EFLEX/, 'E-FLEX') }))) : undefined })),
  refs: refs.map(({ id, type, label, sub, product, variant, href, terms }) => ({ id, type, label, sub, product, variant, href, terms })),
};
fs.writeFileSync(path.join(root, 'src/data/lite.json'), JSON.stringify(lite));
const limaRefs = limas.lines.reduce((s, L) => s + L.refs.length, 0);
if (limaRefs !== 136) { console.error('limas != 136'); process.exit(1); }
console.log(`catalog: ${products.reduce((s, p) => s + p.gallery.length, 0)} imágenes del fabricante, ${limaRefs} limas;`, `catalog: ${products.length} fichas, ${refs.length} referencias buscables, ${categories.length} secciones`);
