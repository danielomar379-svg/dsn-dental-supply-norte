// Acceptance tests (prompt 2.0, section 7). Run against a running server:
//   BASE=http://localhost:3200 node tests/e2e.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const BASE = process.env.BASE || 'http://localhost:3200';
const OUT = process.env.SHOTS || '/tmp/shots';
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
const results = [];
const errors = [];
async function test(name, fn) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource.*(404|503)/.test(m.text())) errors.push(`${name}: ${m.text()}`); });
  try { await fn(page, ctx); results.push(['OK', name]); }
  catch (e) { results.push(['FALLA', name, e.message.split('\n')[0]]); }
  await ctx.close();
}

// 2 · Search lands on the right reference
const searches = [
  ['E-connect S+', '/productos/endodoncia-restauracion/e-connect-s-plus'],
  ['E-connect S', '/productos/endodoncia-restauracion/e-connect-s'],
  ['NanoPix-M 1.5', '/productos/rayos-x/nanopix-m?v=1-5'],
  ['P50L-S', '/productos/endodoncia-restauracion/puntas-ultrasonicas?ref=P50L-S'],
  ['TC1-SD', '/productos/endodoncia-restauracion/puntas-ultrasonicas?ref=TC1-SD'],
  ['Brilliance 48', '/productos/optica/brilliance-48-pro'],
  ['E-ASP1', '/productos/implantes-cirugia/motorturbo-e-asp1'],
  ['escáner intraoral', '/productos/impresiones-digitales/helios-'],
];
for (const [q, expect] of searches) {
  await test(`Búsqueda «${q}»`, async (page) => {
    await page.goto(BASE + '/');
    await page.keyboard.press('/');
    await page.getByRole('dialog').getByLabel('Buscar').fill(q);
    const first = page.locator('.search-card .result').first();
    await first.waitFor();
    const href = await first.getAttribute('href');
    assert.ok(href.startsWith(expect), `primer resultado ${href}`);
    await page.keyboard.press('Enter');
    await page.waitForURL((u) => u.pathname === expect.split('?')[0] || u.href.includes(expect.split('?')[0]));
  });
}

await test('10 limas y 74 puntas sin duplicados', async (page) => {
  await page.goto(BASE + '/productos/endodoncia-restauracion/e-style-e-flex');
  await page.locator('.picker .opt').first().waitFor();
  assert.equal(await page.locator('.picker .opt').count(), 10);
  await page.goto(BASE + '/productos/endodoncia-restauracion/puntas-ultrasonicas');
  const codes = await page.locator('.code').allInnerTexts();
  assert.equal(codes.length, 74); assert.equal(new Set(codes).size, 74);
});

// 3 · E-Sanit 18/23 and GP F2 vs PP F2
await test('E-Sanit 18 ↔ 23, GP F2 y PP F2 separados, solicitud con folio', async (page) => {
  await page.goto(BASE + '/productos/equipos-grandes/e-sanit');
  await page.getByRole('button', { name: 'E-Sanit 18' }).click();
  await page.waitForURL(/v=18/);
  await page.locator('#specs').waitFor();
  assert.ok((await page.locator('section[aria-labelledby="specs"]').innerText()).includes('18 L'));
  await page.getByRole('button', { name: 'Agregar a cotización' }).click();
  await page.getByRole('button', { name: 'E-Sanit 23' }).click();
  await page.waitForURL(/v=23/);
  assert.ok((await page.locator('section[aria-labelledby="specs"]').innerText()).includes('23 L'));
  await page.getByRole('button', { name: 'Agregar a cotización' }).click();

  for (const slug of ['conos-gutapercha', 'puntas-papel']) {
    await page.goto(BASE + `/productos/endodoncia-restauracion/${slug}`);
    await page.getByRole('button', { name: /^F2/ }).click();
    await page.getByRole('button', { name: /No\. 25/ }).click();
    await page.getByRole('button', { name: 'Agregar a cotización' }).click();
  }
  await page.goto(BASE + '/cotizacion');
  await page.locator('.line').nth(3).waitFor();
  const labels = await page.locator('.line b').allInnerTexts();
  assert.deepEqual(labels.sort(), ['E-Sanit 18', 'E-Sanit 23', 'GP F2 (para Pro Taper Gold)', 'PP F2 (para Pro Taper Gold)'].sort(), JSON.stringify(labels));

  // invalid form: errors are announced and nothing is sent
  await page.getByRole('button', { name: /Enviar solicitud/ }).click();
  assert.ok(await page.getByText('Escribe tu nombre.').isVisible());
  assert.equal(await page.locator('.line').count(), 4);

  await page.getByLabel('Nombre completo').fill('Prueba de aceptación');
  await page.getByLabel(/Correo electrónico/).fill('prueba@example.com');
  await page.getByRole('checkbox', { name: /Autorizo/ }).check();
  await page.getByRole('button', { name: /Enviar solicitud/ }).click();
  await page.waitForURL(/\/solicitud\/DSN-C-/);
  await page.getByText('E-Sanit 23').waitFor();
  const body = await page.locator('main').innerText();
  for (const t of ['E-Sanit 18', 'E-Sanit 23', 'GP F2', 'PP F2']) assert.ok(body.includes(t), t);
  await page.screenshot({ path: `${OUT}/solicitud.png`, fullPage: true });
});

await test('Error de red conserva la selección y no duplica', async (page, ctx) => {
  await page.goto(BASE + '/productos/rayos-x/hyperlight-g');
  await page.getByRole('button', { name: 'Agregar a cotización' }).click();
  await page.goto(BASE + '/cotizacion');
  await page.getByLabel('Nombre completo').fill('Prueba red');
  await page.getByLabel(/Teléfono/).fill('8112345678');
  await page.getByRole('checkbox', { name: /Autorizo/ }).check();
  await ctx.route('**/api/requests', (r) => r.abort());
  await page.getByRole('button', { name: /Enviar solicitud/ }).click();
  await page.locator('.alert.err').waitFor();
  assert.equal(await page.locator('.line').count(), 1);
  await ctx.unroute('**/api/requests');
  await page.getByRole('button', { name: /Enviar solicitud/ }).click();
  await page.waitForURL(/\/solicitud\//);
});

await test('Compra en línea con precio publicado', async (page) => {
  await page.goto(BASE + '/productos/equipos-grandes/e-sanit?v=23');
  await page.getByRole('button', { name: 'Comprar' }).click();
  await page.waitForURL(/modo=compra/);
  await page.getByLabel('Nombre completo').fill('Comprador de prueba');
  await page.getByLabel(/Correo electrónico/).fill('compra@example.com');
  await page.getByLabel(/Teléfono/).fill('8112345678');
  await page.getByLabel('Calle, número y colonia').fill('Av. Prueba 100, Centro');
  await page.getByLabel('Código postal').fill('64000');
  await page.getByLabel('Ciudad').fill('Monterrey');
  await page.getByLabel(/^Estado/).selectOption('Nuevo León');
  await page.getByRole('checkbox', { name: /Autorizo/ }).check();
  await page.getByRole('button', { name: /Registrar pedido|Pagar/ }).click();
  await page.waitForURL(/\/pedido\/DSN-P-/);
  await page.getByText('Pendiente de pago').waitFor();
});

// 4 · Comparator and viewer pages
await test('Comparador Helios y visor en páginas 43, 45, 46 y 61', async (page) => {
  await page.goto(BASE + '/comparar?ids=helios-500,helios-680');
  const t = await page.locator('table.cmp').innerText();
  assert.ok(t.includes('20.0 µm') && t.includes('16.0 µm') && t.includes('STL / PLY / OBJ'));
  await page.getByLabel('Solo diferencias').check();
  assert.ok(!(await page.locator('table.cmp').innerText()).includes('STL / PLY / OBJ'));
  for (const [p, txt] of [[43, 'Helios 500'], [45, 'Helios 680'], [46, 'Acuvision X'], [61, 'E-Sanit']]) {
    await page.goto(BASE + `/descargas?p=${p}`);
    await page.getByText(`Página ${p} de 61`).waitFor();
    assert.ok((await page.locator('.viewer-bar h2').innerText()).includes(txt));
  }
  await page.goto(BASE + '/productos/optica/acuvision-x');
  assert.equal(await page.getByRole('link', { name: /Ver en el catálogo \(p\. 46/ }).getAttribute('href'), '/descargas?p=46');
});

await test('Admin sin sesión no expone datos', async (page) => {
  const r = await page.goto(BASE + '/admin');
  assert.equal(r.status(), 200);
  const txt = await page.locator('main').innerText();
  assert.ok(!/DSN-C-|DSN-P-/.test(txt));
  const api = await page.request.get(BASE + '/api/requests/DSN-C-000000-00000?k=00000000000000000000000000000000');
  assert.equal(api.status(), 404);
});

await test('Teclado: buscador con flechas y Escape', async (page) => {
  await page.goto(BASE + '/');
  await page.keyboard.press('/');
  await page.keyboard.type('helios');
  await page.keyboard.press('ArrowDown');
  assert.equal(await page.locator('.result[aria-selected="true"]').count(), 1);
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('dialog').count(), 0);
});

// 5 · Widths, no horizontal overflow
for (const w of [360, 390, 768, 1440, 1920]) {
  await test(`Sin desbordamiento horizontal a ${w}px`, async (page) => {
    await page.setViewportSize({ width: w, height: 900 });
    for (const u of ['/', '/productos', '/productos/optica/acuvision-x', '/comparar?ids=helios-500,helios-680', '/cotizacion', '/descargas']) {
      await page.goto(BASE + u);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(over <= 1, `${u} desborda ${over}px`);
    }
    if (w === 390 || w === 1440) for (const [n, u] of [['inicio', '/'], ['ficha', '/productos/optica/acuvision-x'], ['comparador', '/comparar?ids=helios-500,helios-680']]) {
      await page.goto(BASE + u); await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/${n}-${w}.png`, fullPage: false });
    }
  });
}

await test('Movimiento reducido', async (page) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(BASE + '/');
  const op = await page.locator('.stagger > *').first().evaluate((el) => getComputedStyle(el).opacity);
  assert.equal(op, '1');
  const tr = await page.locator('.split > span > span').first().evaluate((el) => getComputedStyle(el).animationName);
  assert.equal(tr, 'none');
});

await test('Limas: 136 referencias, filtro por medida y cotización de una lima', async (page) => {
  await page.goto(BASE + '/productos/endodoncia-restauracion/e-style-e-flex?linea=blue#limas');
  await page.waitForSelector('.limas-line[aria-selected="true"]');
  const total = await page.locator('.limas-line small').allTextContents();
  assert.equal(total.reduce((s, t) => s + parseInt(t), 0), 136);
  assert.match(await page.locator('.limas-head h3').textContent(), /E-FLEX BLUE/);
  await page.getByRole('button', { name: '31 mm', exact: true }).click();
  const rows = await page.locator('.limas-table tbody tr').count();
  assert.equal(rows, 8);
  await page.locator('#lima-5181258 .lbtn').click();
  await page.goto(BASE + '/cotizacion');
  await page.waitForSelector('.line');
  const txt = await page.locator('.line').first().textContent();
  assert.match(txt, /E-FLEX BLUE 04 31/); assert.match(txt, /5181258/);
});

await test('Búsqueda por código de lima «6028352»', async (page) => {
  await page.goto(BASE + '/');
  await page.keyboard.press('/');
  await page.locator('.search-field input').first().fill('6028352');
  const first = page.locator('.result').first();
  await first.waitFor();
  assert.match(await first.textContent(), /E-FLEX S 25/);
});

for (const r of results) console.log(r.join(' · '));
console.log(errors.length ? `\nErrores de consola (${errors.length}):\n` + [...new Set(errors)].join('\n') : '\nSin errores de consola.');
await browser.close();
process.exit(results.some((r) => r[0] !== 'OK') ? 1 : 0);
