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

test('después de la portada, los accesos directos quedan a un paso', async ({ page, isMobile }) => {
  await page.goto('/');
  const shortcuts = page.getByRole('navigation', { name: 'Accesos directos' }).getByRole('link');
  await expect(shortcuts).toHaveCount(8);
  // La primera fila aparece antes de bajar 1,3 pantallas.
  const limit = page.viewportSize()!.height * 1.3;
  const boxes = await Promise.all((await shortcuts.all()).map((link) => link.boundingBox()));
  expect(boxes[0]!.y + boxes[0]!.height).toBeLessThanOrEqual(limit);
  for (const box of boxes) expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(90);
  // Nada se corta dentro de los botones, tampoco en pantallas angostas.
  if (isMobile) await page.setViewportSize({ width: 360, height: 780 });
  expect(await page.locator('main a').evaluateAll((links) => links.filter((a) => a.scrollWidth > a.clientWidth + 1 && getComputedStyle(a).display !== 'inline').map((a) => a.textContent))).toEqual([]);
  if (isMobile) await page.setViewportSize({ width: 412, height: 839 });
  // Recorrido corto: el inicio entero no supera estas pantallas.
  expect(await page.evaluate(() => document.querySelector('main')!.scrollHeight / innerHeight)).toBeLessThan(isMobile ? 7 : 5.6);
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

test('portada: se maneja con flechas y teclado', async ({ page }) => {
  await page.goto('/');
  const hero = page.getByRole('region', { name: 'Destacados de ASUNT' });
  const dots = hero.getByRole('button', { name: /Ir a la diapositiva/ });
  const count = await dots.count();
  expect(count).toBeGreaterThanOrEqual(4);
  await expect(dots.first()).toHaveAttribute('aria-current', 'true');
  await hero.getByRole('button', { name: 'Diapositiva siguiente' }).click();
  await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(dots.nth(2)).toHaveAttribute('aria-current', 'true');
  await hero.getByRole('button', { name: 'Diapositiva anterior' }).click();
  await hero.getByRole('button', { name: 'Diapositiva anterior' }).click();
  await hero.getByRole('button', { name: 'Diapositiva anterior' }).click();
  await expect(dots.nth(count - 1)).toHaveAttribute('aria-current', 'true');
  // Solo la diapositiva visible se puede recorrer con el teclado.
  await expect(hero.locator('[aria-roledescription="diapositiva"]:not([inert])')).toHaveCount(1);
  await expect(hero.locator('[aria-roledescription="diapositiva"]:not([inert])')).toHaveAttribute('aria-label', new RegExp(`^${count} de ${count}: `));

  // Las flechas se ven enteras: la franja de abajo no las tapa.
  const next = await hero.getByRole('button', { name: 'Diapositiva siguiente' }).boundingBox();
  const below = await page.getByRole('heading', { name: '¿Qué necesitás hoy?' }).locator('xpath=ancestor::section[1]').boundingBox();
  expect(next!.y + next!.height).toBeLessThanOrEqual(below!.y);
});

test('portada: el botón entre las flechas pausa y reanuda el pase', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const hero = page.getByRole('region', { name: 'Destacados de ASUNT' });
  const dots = hero.getByRole('button', { name: /Ir a la diapositiva/ });
  const pause = hero.getByRole('button', { name: 'Pausar el pase de diapositivas' });
  // Queda entre la flecha anterior y la siguiente.
  const [prev, mid, next] = await Promise.all([hero.getByRole('button', { name: 'Diapositiva anterior' }).boundingBox(), pause.boundingBox(), hero.getByRole('button', { name: 'Diapositiva siguiente' }).boundingBox()]);
  expect(prev!.x).toBeLessThan(mid!.x);
  expect(mid!.x).toBeLessThan(next!.x);
  expect(Math.abs(mid!.y - next!.y)).toBeLessThan(2);
  await pause.click();
  await expect(hero).toHaveAttribute('data-playing', 'false');
  await page.mouse.move(5, 5);
  await page.clock.runFor(10_000);
  await expect(dots.first()).toHaveAttribute('aria-current', 'true');
  // Las flechas siguen andando con el pase en pausa.
  await hero.getByRole('button', { name: 'Diapositiva siguiente' }).click();
  await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
  await page.clock.runFor(10_000);
  await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
  await hero.getByRole('button', { name: 'Reanudar el pase de diapositivas' }).click();
  await expect(hero).toHaveAttribute('data-playing', 'true');
  await page.clock.runFor(8_500);
  await expect(dots.nth(2)).toHaveAttribute('aria-current', 'true');
});

for (const [name, reducedMotion] of [['con movimiento', 'no-preference'], ['con el sistema en movimiento reducido', 'reduce']] as const) {
  test(`portada: pasa sola cada 8 segundos aunque el mouse esté encima, ${name}`, async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion });
    const page = await context.newPage();
    await page.clock.install();
    await page.goto('/');
    const hero = page.getByRole('region', { name: 'Destacados de ASUNT' });
    const dots = hero.getByRole('button', { name: /Ir a la diapositiva/ });
    await expect(hero).toHaveAttribute('data-playing', 'true');
    await page.mouse.move(700, 400);
    await page.clock.runFor(8_500);
    await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
    await page.clock.runFor(8_500);
    await expect(dots.nth(2)).toHaveAttribute('aria-current', 'true');
    await context.close();
  });
}

test('portada: si la persona pausó las animaciones en el pie, no pasa sola', async ({ browser }) => {
  const context = await browser.newContext();
  await context.addInitScript(() => localStorage.setItem('asunt-movimiento', 'off'));
  const page = await context.newPage();
  await page.clock.install();
  await page.goto('/');
  const hero = page.getByRole('region', { name: 'Destacados de ASUNT' });
  await expect(hero.getByRole('button', { name: 'Diapositiva siguiente' })).toBeVisible();
  await expect(hero).toHaveAttribute('data-playing', 'false');
  await page.clock.runFor(10_000);
  const dots = hero.getByRole('button', { name: /Ir a la diapositiva/ });
  await expect(dots.first()).toHaveAttribute('aria-current', 'true');
  // El botón del medio ofrece reanudar solo esta portada.
  await hero.getByRole('button', { name: 'Reanudar el pase de diapositivas' }).click();
  await page.clock.runFor(8_500);
  await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
  await context.close();
});

test('horarios: la ventana muestra todo por día, centro y especialidad', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-21T09:30:00-03:00'));
  await page.goto('/');
  const opener = page.getByRole('button', { name: /Ver todos los horarios/ });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Horarios de especialistas' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Lunes (hoy)' })).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog.getByText(/^\d+ especialidades atienden el lunes$/)).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include('dialog[open]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  await dialog.getByRole('button', { name: 'Martes' }).click();
  await expect(dialog.getByText(/atienden el martes$/)).toBeVisible();
  await dialog.getByPlaceholder('Buscar una especialidad').fill('cardio');
  await expect(dialog.getByText(/^1 especialidad atiende el martes$/)).toBeVisible();
  await expect(dialog.getByText('Dr. Vázquez Gustavo')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('horarios: abierto, por cerrar y cerrado se distinguen', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-21T13:45:00-03:00'));
  await page.goto('/');
  const places = page.getByRole('region', { name: 'Dónde atendemos' });
  await expect(places.locator('[data-state="soon"]').first()).toContainText('Cierra pronto');
  await expect(places.locator('[data-state="open"]').first()).toContainText('Abierto hasta');
  await page.clock.setFixedTime(new Date('2026-12-21T21:00:00-03:00'));
  await page.reload();
  await expect(places.getByText('Ahora está todo cerrado')).toBeVisible();
  await expect(places.locator('li[data-state="closed"]')).toHaveCount(await places.getByRole('listitem').count());
  await expect(places.getByText(/^Cerrado\. Abre mañana a las/).first()).toBeVisible();
});

test('todas las secciones se despliegan', async ({ page }) => {
  await page.goto('/');
  const sections = page.getByRole('region', { name: 'Todas las secciones' });
  const members = sections.locator('details').filter({ has: page.locator('summary', { hasText: /^Afiliados/ }) });
  await expect(members.getByRole('link', { name: 'Jubilados' })).toBeHidden();
  await members.locator('summary').click();
  await members.getByRole('link', { name: 'Jubilados' }).click();
  await expect(page).toHaveURL(/afiliados\/jubilados/);
});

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
