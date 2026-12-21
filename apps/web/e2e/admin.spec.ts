import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';

test.describe.configure({ mode: 'serial' });
const env = Object.fromEntries(readFileSync(path.resolve(import.meta.dirname, '../../api/.env'), 'utf8').split('\n').filter((l) => /^\w+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
let page: Page;

test.beforeAll(async ({ browser }) => {
  page = await (await browser.newContext()).newPage();
  page.on('dialog', (dialog) => void dialog.accept());
  await page.goto('/admin/ingresar');
  await page.getByLabel('Correo').fill(env.ADMIN_EMAIL!);
  await page.getByLabel('Contraseña').fill(env.ADMIN_PASSWORD!);
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('heading', { name: /^Hola/ })).toBeVisible();
});
test.afterAll(() => page.context().close());

test('una noticia en borrador no se ve; al publicarla, sí', async () => {
  const title = `Prueba automática ${Date.now()}`;
  await page.goto('/admin/news/nuevo');
  await page.getByLabel(/^Título/).fill(title);
  await page.getByRole('textbox', { name: 'Contenido' }).click();
  await page.keyboard.type('Texto escrito desde el panel');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByRole('heading', { name: 'Editar noticia' })).toBeVisible();
  const url = `/noticias/${await page.getByLabel(/^Dirección/).inputValue()}`;
  expect((await page.request.get(url)).status()).toBe(404);

  await page.getByLabel(/^Estado/).selectOption('published');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Cambios guardados')).toBeVisible();
  expect(await (await page.request.get(url)).text()).toContain('Texto escrito desde el panel');
  expect(await (await page.request.get('/noticias')).text()).toContain(title);

  await page.getByRole('button', { name: 'Eliminar' }).click();
  await expect(page).toHaveURL(/\/admin\/news$/);
  expect((await page.request.get(url)).status()).toBe(404);
});

test('se edita un bloque de una página y se ve en el sitio', async () => {
  await page.goto('/admin/pages/nuevo');
  await page.getByLabel(/^Título/).fill('Página de prueba');
  await page.getByLabel('Sumar un bloque').selectOption('faq');
  await page.getByRole('button', { name: 'Agregar bloque' }).click();
  await page.getByRole('button', { name: 'Agregar elemento' }).click();
  await page.getByLabel(/^Pregunta/).fill('¿Funciona?');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Respuesta es obligatorio' })).toBeVisible();
  await page.getByLabel(/^Respuesta/).fill('Sí, funciona');
  await page.getByLabel('Mostrar en el menú').uncheck();
  await page.getByLabel(/^Estado/).selectOption('published');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByRole('heading', { name: 'Editar página' })).toBeVisible();
  expect(await (await page.request.get('/pagina-de-prueba')).text()).toContain('Sí, funciona');
  await page.getByRole('button', { name: 'Eliminar' }).click();
  await expect(page).toHaveURL(/\/admin\/pages$/);
});

test('el formulario de contacto llega a la bandeja', async () => {
  const text = `Mensaje de prueba ${Date.now()}`;
  await page.goto('/contacto/comunicate-con-nosotros');
  await page.getByLabel('Nombre y apellido').fill('Persona de prueba');
  await page.getByLabel('Correo electrónico').fill('prueba@example.com');
  await page.getByLabel('Motivo').selectOption('Afiliación');
  await page.getByLabel('Mensaje').fill(text);
  await page.getByRole('button', { name: 'Enviar mensaje' }).click();
  await expect(page.getByRole('heading', { name: 'Mensaje enviado' })).toBeVisible();
  await page.goto('/admin/messages');
  const item = page.getByRole('listitem').filter({ hasText: text });
  await expect(item).toBeVisible();
  await item.getByRole('button', { name: 'Eliminar' }).click();
  await expect(item).toBeHidden();
});

test('cada pantalla del panel carga y es accesible', async () => {
  test.setTimeout(90_000);
  for (const name of ['', 'news', 'pages', 'places', 'practitioners', 'plans', 'channels', 'documents', 'authorities', 'settings', 'redirects', 'users', 'messages', 'media', 'places/nuevo', 'news/nuevo']) {
    await page.goto(`/admin/${name}`);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByText('Cargando')).toHaveCount(0);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(violations.map((v) => `${name} ${v.id}: ${v.nodes.map((n) => n.target).slice(0, 3)}`)).toEqual([]);
  }
});
