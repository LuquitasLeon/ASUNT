import AxeBuilder from '@axe-core/playwright';
import type { NavNode } from '@asunt/contracts';
import { expect, test } from '@playwright/test';

const flatten = (nodes: NavNode[]): NavNode[] => nodes.flatMap((n) => [n, ...flatten(n.children)]);

test('todo el sitemap responde, con título propio y sin desborde lateral', async ({ page, request }) => {
  test.setTimeout(120_000);
  const nodes = flatten((await (await request.get('/api/site/navigation')).json()) as NavNode[]);
  expect(nodes.length).toBe(49);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`));
  page.on('console', (message) => message.type() === 'error' && errors.push(`${page.url()}: ${message.text()}`));
  for (const node of nodes) {
    const response = await page.goto(node.path);
    expect(response?.status(), node.path).toBe(200);
    await expect(page.locator('h1'), node.path).toHaveText(new RegExp(node.title.replace(/[()]/g, '.')));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), node.path).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test('los enlaces internos de cada página existen', async ({ request }) => {
  const paths = flatten((await (await request.get('/api/site/navigation')).json()) as NavNode[]).map((n) => n.path);
  const links = new Set<string>();
  for (const path of ['/', '/beneficios', ...paths]) for (const [, href] of (await (await request.get(path)).text()).matchAll(/href="(\/(?!_next)[^"#?]*)"/g)) links.add(href!);
  const broken: string[] = [];
  const queue = [...links];
  await Promise.all(Array.from({ length: 6 }, async () => { for (let href = queue.pop(); href; href = queue.pop()) if ((await request.get(href)).status() !== 200) broken.push(href); }));
  expect(broken).toEqual([]);
});

for (const path of ['/', '/afiliados', '/afiliados/estudiantes', '/afiliados/jubilados', '/afiliados/telemedicina', '/prestaciones/centros-medicos', '/prestaciones/laboratorio', '/prestaciones/planes', '/prestaciones/planes/pas', '/prestaciones/planes/discapacidad', '/prestaciones/emergencias', '/prestaciones/cobertura-nacional', '/institucional/autoridades', '/institucional/accion-social/historia', '/noticias', '/noticias/archivo', '/noticias/para-que-sirve-el-token-de-seguridad', '/contacto/whatsapp', '/contacto/comunicate-con-nosotros', '/beneficios', '/no-existe']) {
  test(`accesibilidad: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target} ${n.any[0]?.message ?? ''}`).slice(0, 4).join(' | ')}`)).toEqual([]);
  });
}

for (const width of [360, 768, 1024, 1440]) {
  test(`los teléfonos de emergencia entran en su tarjeta a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/prestaciones/emergencias');
    const gaps = await page.locator('main a[href^="tel:"]').evaluateAll((cards) => cards.map((card) => {
      const range = document.createRange();
      range.selectNodeContents(card);
      return card.getBoundingClientRect().right - Math.max(...[...range.getClientRects()].map((r) => r.right));
    }));
    expect(gaps.length).toBeGreaterThan(0);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(10);
  });
}

test('las direcciones viejas llevan a las nuevas', async ({ request }) => {
  for (const [from, to] of [['/afiliacion', '/afiliados/afiliaciones'], ['/farmacia', '/prestaciones/farmacias'], ['/para-que-sirve-el-token-de-seguridad', '/noticias/para-que-sirve-el-token-de-seguridad']] as const) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(308);
    expect(response.headers().location).toBe(to);
  }
  expect((await request.get('/no-existe')).status()).toBe(404);
});

test('el buscador encuentra y navega', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar en el sitio' }).click();
  await page.getByPlaceholder('¿Qué estás buscando?').fill('optica');
  await page.getByRole('dialog').getByRole('link', { name: /Óptica/ }).first().click();
  await expect(page).toHaveURL(/\/prestaciones\/optica/);
  await expect(page.getByRole('dialog', { name: 'Buscar' })).toBeHidden();
});

test('buscar una especialidad lleva a sus horarios', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Buscar en el sitio' }).click();
  await page.getByPlaceholder('¿Qué estás buscando?').fill('cardio');
  const hit = page.getByRole('dialog').getByRole('listitem').first();
  await expect(hit).toContainText('Cardiología');
  expect((await hit.boundingBox())!.height).toBeLessThan(140);
  await hit.getByRole('link').click();
  await expect(page.getByRole('button', { name: 'Cardiología' })).toHaveAttribute('aria-pressed', 'true');
});

for (const width of [360, 390, 768, 1024, 1280, 1366, 1440, 1920]) {
  test(`la cabecera entra completa a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const boxes = await page.locator('header [data-bar]').evaluate((bar) => {
      const limit = bar.getBoundingClientRect();
      const rects = [...bar.children].map((c) => c.getBoundingClientRect()).filter((r) => r.width > 0);
      return { inside: rects.every((r) => r.left >= limit.left && r.right <= limit.right), apart: rects.every((r, i) => i === 0 || r.left >= rects[i - 1]!.right) };
    });
    expect(boxes).toEqual({ inside: true, apart: true });
  });
}

test('se encuentra un especialista por especialidad y día', async ({ page }) => {
  await page.goto('/prestaciones/centros-medicos');
  await page.getByRole('button', { name: 'Cardiología' }).click();
  await page.getByRole('button', { name: 'Martes' }).click();
  await expect(page.getByText('3 profesionales')).toBeVisible();
  await expect(page.getByText('Dr. Vázquez Gustavo').first()).toBeVisible();
});

test('el inicio resuelve lo principal en la primera pantalla', async ({ page, isMobile }) => {
  await page.goto('/');
  const shortcuts = page.getByRole('navigation', { name: 'Accesos directos' }).getByRole('link');
  await expect(shortcuts).toHaveCount(8);
  const limit = page.viewportSize()!.height - (isMobile ? 72 : 0);
  const boxes = await Promise.all((await shortcuts.all()).map((link) => link.boundingBox()));
  for (const box of boxes) expect(box!.y + box!.height).toBeLessThanOrEqual(limit);
  for (const box of boxes) expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(90);
  // Nada se corta dentro de los botones, tampoco en pantallas angostas.
  if (isMobile) await page.setViewportSize({ width: 360, height: 780 });
  expect(await page.locator('main a').evaluateAll((links) => links.filter((a) => a.scrollWidth > a.clientWidth + 1 && getComputedStyle(a).display !== 'inline').map((a) => a.textContent))).toEqual([]);
  if (isMobile) await page.setViewportSize({ width: 412, height: 839 });
  // Recorrido corto: el inicio entero no supera estas pantallas.
  expect(await page.evaluate(() => document.querySelector('main')!.scrollHeight / innerHeight)).toBeLessThan(isMobile ? 5 : 4.2);
  await page.getByRole('button', { name: 'Buscar un médico' }).click();
  await expect(page.getByPlaceholder('¿Qué estás buscando?')).toBeFocused();
});

for (const [when, title, chart] of [['2026-12-21T09:30:00-03:00', 'Hoy atienden', true], ['2026-12-26T10:00:00-03:00', 'El lunes atienden', false], ['2026-12-27T10:00:00-03:00', 'Mañana atienden', false]] as const) {
  test(`portada: ${title}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(when));
    await page.goto('/');
    const agenda = page.getByRole('region', { name: title });
    await expect(agenda.getByRole('listitem').first()).toBeVisible();
    await expect(agenda.getByText('(en este momento)').first()).toHaveCount(chart ? 1 : 0);
    await agenda.getByRole('listitem').first().getByRole('link').click();
    await expect(page).toHaveURL(/centros-medicos\?especialidad=/);
    await expect(page.getByText(/^\d+ profesional/)).toBeVisible();
  });
}

test('se puede pausar el movimiento y la elección se recuerda', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-motion', 'on');
  await page.getByRole('contentinfo').getByRole('button', { name: 'Pausar animaciones' }).click();
  await expect(html).toHaveAttribute('data-motion', 'off');
  await page.goto('/afiliados');
  await expect(html).toHaveAttribute('data-motion', 'off');
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
});

test('sin JavaScript el contenido se lee igual', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/afiliados/estudiantes');
  await expect(page.getByText('Constancia de alumno regular')).toBeVisible();
  await context.close();
});

test('menú con teclado', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) {
    await page.getByRole('button', { name: 'Abrir el menú' }).click();
    const menu = page.getByRole('dialog', { name: 'Menú' });
    await menu.locator('summary', { hasText: 'Prestaciones' }).click();
    await menu.getByRole('link', { name: 'Laboratorio' }).click();
    await expect(page).toHaveURL(/laboratorio/);
    await expect(menu).toBeHidden();
    return;
  }
  const trigger = page.getByRole('navigation', { name: 'Principal' }).getByRole('button', { name: 'Prestaciones' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Todo en Prestaciones' }).first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});
