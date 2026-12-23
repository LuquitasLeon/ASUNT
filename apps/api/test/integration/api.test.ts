import 'reflect-metadata';
import { PublishStatus, Role, Section, Tone } from '@asunt/contracts';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import sharp from 'sharp';
import request, { type Agent } from 'supertest';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { AuditLog } from '../../src/core/change-notifier.js';

const PASSWORD = 'una-clave-de-prueba';
const CSRF = ['x-asunt-csrf', '1'] as const;
let app: INestApplication;
let admin: Agent;
let editor: Agent;
let anonymous: Agent;

const login = async (email: string, password = PASSWORD) => {
  const agent = request.agent(app.getHttpServer());
  await agent.post('/api/auth/login').set(...CSRF).send({ email, password }).expect(200);
  return agent;
};
const page = (data: object) => ({ section: Section.Members, tone: Tone.Standard, status: PublishStatus.Published, showInNav: true, blocks: [], ...data });

beforeAll(async () => {
  Object.assign(process.env, {
    DATABASE_URL: inject('databaseUrl'), STORAGE_DIR: inject('storageDir'), JWT_SECRET: 'x'.repeat(40),
    ADMIN_EMAIL: 'admin@test.ar', ADMIN_PASSWORD: PASSWORD, WEB_URL: '', CONTACT_TO: '', SMTP_URL: '',
  });
  const { AppModule } = await import('../../src/app.module.js');
  const { configureApp } = await import('../../src/bootstrap.js');
  const { Seeder } = await import('../../src/database/seeds/seeder.js');
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = module.createNestApplication();
  configureApp(app);
  await app.init();
  await app.get(DataSource).runMigrations();
  await new Seeder(app).run();
  admin = await login('admin@test.ar');
  await admin.post('/api/admin/users').set(...CSRF).send({ name: 'Editora', email: 'editor@test.ar', role: Role.Editor, active: true, password: PASSWORD }).expect(201);
  editor = await login('editor@test.ar');
  anonymous = request.agent(app.getHttpServer());
});
afterAll(() => app?.close());

describe('acceso', () => {
  it('no deja entrar sin sesión ni con contraseña incorrecta', async () => {
    await anonymous.get('/api/admin/news').expect(401);
    await anonymous.post('/api/auth/login').set(...CSRF).send({ email: 'admin@test.ar', password: 'otra' }).expect(401);
    await anonymous.post('/api/auth/login').set(...CSRF).send({ email: { $ne: 1 }, password: [] }).expect(401);
  });

  it('exige la cabecera anti CSRF en cada escritura', async () => {
    await admin.post('/api/admin/authorities').send({ name: 'A', position: 'B' }).expect(403);
  });

  it('reserva usuarios y redirecciones al administrador', async () => {
    await editor.get('/api/admin/users').expect(403);
    await editor.get('/api/admin/redirects').expect(403);
    await editor.get('/api/admin/news').expect(200);
  });

  it('nunca devuelve la contraseña cifrada', async () => {
    const { body } = await admin.get('/api/admin/users').expect(200);
    expect(JSON.stringify(body)).not.toMatch(/passwordHash|argon2/);
  });

  it('cierra las sesiones abiertas al cambiar la contraseña', async () => {
    const { body } = await admin.post('/api/admin/users').set(...CSRF).send({ name: 'Temporal', email: 'temp@test.ar', role: Role.Editor, active: true, password: PASSWORD }).expect(201);
    const temp = await login('temp@test.ar');
    await temp.get('/api/auth/me').expect(200);
    const changed = await admin.put(`/api/admin/users/${body.id}`).set(...CSRF).send({ password: `${PASSWORD}-2` }).expect(200);
    expect(JSON.stringify(changed.body)).not.toMatch(/argon2/);
    await temp.get('/api/auth/me').expect(401);
    await login('temp@test.ar', `${PASSWORD}-2`);
  });

  it('no permite quitarse el propio acceso', async () => {
    const me = (await admin.get('/api/auth/me')).body;
    await admin.put(`/api/admin/users/${me.id}`).set(...CSRF).send({ role: Role.Editor }).expect(400);
    await admin.delete(`/api/admin/users/${me.id}`).set(...CSRF).expect(400);
  });
});

describe('noticias', () => {
  it('muestra solo lo publicado y ya vigente', async () => {
    const base = { title: 'Noticia de prueba', html: '<p>Hola</p><script>x</script>', publishedAt: '2026-01-10T12:00:00Z' };
    const draft = (await editor.post('/api/admin/news').set(...CSRF).send({ ...base, status: PublishStatus.Draft }).expect(201)).body;
    expect(draft.html).toBe('<p>Hola</p>');
    await anonymous.get(`/api/site/news/${draft.slug}`).expect(404);
    await editor.put(`/api/admin/news/${draft.id}`).set(...CSRF).send({ status: PublishStatus.Published }).expect(200);
    await anonymous.get(`/api/site/news/${draft.slug}`).expect(200);
    await editor.put(`/api/admin/news/${draft.id}`).set(...CSRF).send({ publishedAt: '2099-01-01T00:00:00Z' }).expect(200);
    await anonymous.get(`/api/site/news/${draft.slug}`).expect(404);
    expect((await anonymous.get('/api/site/news')).body.total).toBe(0);
  });

  it('muestra en la portada solo las diapositivas publicadas, en orden', async () => {
    const initial = (await anonymous.get('/api/site/slides').expect(200)).body as { title: string; order: number }[];
    expect(initial.length).toBeGreaterThanOrEqual(4);
    expect(initial.map((s) => s.order)).toEqual([...initial.map((s) => s.order)].sort((a, b) => a - b));
    const base = { kind: 'photo', color: 'verde', ctaLabel: 'Ver', ctaHref: '/afiliados', highlights: ['Uno'], order: -1 };
    await editor.post('/api/admin/slides').set(...CSRF).send({ ...base, title: 'Diapositiva en borrador', status: PublishStatus.Draft }).expect(201);
    await editor.post('/api/admin/slides').set(...CSRF).send({ ...base, title: 'Diapositiva publicada', status: PublishStatus.Published }).expect(201);
    await editor.post('/api/admin/slides').set(...CSRF).send({ ...base, title: 'Sin enlace', ctaHref: 'javascript:alert(1)', status: PublishStatus.Published }).expect(400);
    const titles = ((await anonymous.get('/api/site/slides').expect(200)).body as { title: string }[]).map((s) => s.title);
    expect(titles[0]).toBe('Diapositiva publicada');
    expect(titles).not.toContain('Diapositiva en borrador');
  });

  it('no repite direcciones', async () => {
    const send = () => editor.post('/api/admin/news').set(...CSRF).send({ title: 'Repetida', html: '<p>.</p>', publishedAt: '2025-03-01T12:00:00Z', status: PublishStatus.Published }).expect(201);
    expect([(await send()).body.slug, (await send()).body.slug]).toEqual(['repetida', 'repetida-2']);
    expect((await anonymous.get('/api/site/news?year=2025&q=REPETIDA')).body.total).toBe(2);
    expect((await anonymous.get('/api/site/news?year=2024')).body.total).toBe(0);
    // Las noticias viejas colgaban de la raíz
    expect((await anonymous.get('/api/site/redirect?path=/repetida')).body.to).toBe('/noticias/repetida');
  });

  it('rechaza datos inválidos con un mensaje claro', async () => {
    const { body } = await editor.post('/api/admin/news').set(...CSRF).send({ title: '', publishedAt: 'ayer', status: 'otro' }).expect(400);
    expect(body.message).toEqual(expect.arrayContaining(['Título es obligatorio', 'Fecha de publicación no es una fecha válida', 'Estado tiene una opción inválida']));
  });
});

describe('páginas', () => {
  it('mueve las páginas internas cuando cambia la dirección', async () => {
    const parent = (await admin.post('/api/admin/pages').set(...CSRF).send(page({ title: 'Madre' })).expect(201)).body;
    const child = (await admin.post('/api/admin/pages').set(...CSRF).send(page({ title: 'Hija', parentId: parent.id })).expect(201)).body;
    expect(child.path).toBe('/madre/hija');
    await admin.put(`/api/admin/pages/${parent.id}`).set(...CSRF).send({ slug: 'nueva' }).expect(200);
    const view = (await anonymous.get('/api/site/page?path=/nueva/hija').expect(200)).body;
    expect(view.breadcrumbs).toEqual([{ title: 'Madre', path: '/nueva' }]);
    await admin.put(`/api/admin/pages/${parent.id}`).set(...CSRF).send({ parentId: child.id }).expect(400);
    await admin.delete(`/api/admin/pages/${parent.id}`).set(...CSRF).expect(400);
  });

  it('no publica las notas internas', async () => {
    const { body } = await anonymous.get('/api/site/page?path=/afiliados/reafiliacion').expect(200);
    expect(JSON.stringify(body)).not.toContain('ASUNT debe enviar');
    const hits = (await anonymous.get('/api/site/search?q=carencias')).body;
    expect(hits).toEqual([]);
  });

  it('oculta del menú las ramas en borrador', async () => {
    const hidden = (await admin.post('/api/admin/pages').set(...CSRF).send(page({ title: 'Oculta', status: PublishStatus.Draft })).expect(201)).body;
    await admin.post('/api/admin/pages').set(...CSRF).send(page({ title: 'Interna', parentId: hidden.id })).expect(201);
    const menu = JSON.stringify((await anonymous.get('/api/site/navigation')).body);
    expect(menu).not.toMatch(/Oculta|Interna/);
    expect(menu).toContain('/afiliados/autorizaciones/medicamentos');
  });
});

describe('buscador', () => {
  it('encuentra sin acentos y no falla con caracteres raros', async () => {
    const hits = (await anonymous.get('/api/site/search?q=OPTICA')).body;
    expect(hits[0].path).toBe('/prestaciones/optica');
    await anonymous.get(`/api/site/search?q=${encodeURIComponent("%_'\\;--")}`).expect(200);
  });
});

describe('contacto', () => {
  const message = { name: 'Ana', email: 'ana@test.ar', subject: 'Consulta', message: 'Hola' };
  it('guarda el mensaje, descarta robots y limita envíos', async () => {
    await anonymous.post('/api/site/contact').send({ ...message, email: 'no' }).expect(400);
    await anonymous.post('/api/site/contact').send(message).expect(204);
    await anonymous.post('/api/site/contact').send({ ...message, website: 'spam' }).expect(204);
    expect((await editor.get('/api/admin/messages')).body.total).toBe(1);
    await anonymous.get('/api/admin/messages').expect(401);
    for (let i = 0; i < 2; i++) await anonymous.post('/api/site/contact').send(message);
    await anonymous.post('/api/site/contact').send(message).expect(429);
  });
});

describe('archivos', () => {
  it('reduce y convierte imágenes, y rechaza lo que no reconoce', async () => {
    const png = await sharp({ create: { width: 2400, height: 1200, channels: 3, background: '#008db8' } }).png().toBuffer();
    const { body } = await editor.post('/api/admin/media').set(...CSRF).attach('file', png, 'Mi Foto.png').expect(201);
    expect(body.mimeType).toBe('image/webp');
    const file = await anonymous.get(body.url).expect(200);
    expect((await sharp(file.body as Buffer).metadata()).width).toBe(1920);
    await editor.post('/api/admin/media').set(...CSRF).attach('file', Buffer.from('<svg onload="x()"/>'), 'x.png').expect(400);
    await editor.delete(`/api/admin/media/${body.id}`).set(...CSRF).expect(204);
    await anonymous.get(body.url).expect(404);
  });
});

it('registra quién hizo cada cambio', async () => {
  const me = (await editor.get('/api/auth/me')).body;
  expect(await app.get(DataSource).getRepository(AuditLog).countBy({ actorId: me.id, resource: 'news' })).toBeGreaterThan(3);
});

describe('migración de textos', () => {
  it('cambia lo que sigue como se cargó y respeta lo editado en el panel', async () => {
    const { EditorialTone1797890000000 } = await import('../../src/database/migrations/EditorialTone1797890000000.js');
    const source = app.get(DataSource);
    const add = (slug: string, intro: string, title: string) => source.query(
      `INSERT INTO pages (title, slug, path, intro, tone, blocks) VALUES ($1::varchar, $1::varchar, '/' || $1::varchar, $2, 'playful', $3)`,
      [slug, intro, JSON.stringify([{ type: 'faq', title, items: [] }, { type: 'richText', html: '<p>Hola</p>' }])],
    );
    await add('sin-editar', 'Tu obra social en el bolsillo.', 'Lo que más nos preguntan');
    await add('editada', 'Texto escrito por ASUNT.', 'Título escrito por ASUNT');
    const runner = source.createQueryRunner();
    await new EditorialTone1797890000000().up(runner);
    await runner.release();
    const read = async (slug: string) => (await source.query('SELECT intro, tone, blocks FROM pages WHERE slug = $1', [slug]))[0];
    expect(await read('sin-editar')).toEqual({
      intro: 'Credencial, autorizaciones y trámites desde el celular.', tone: 'standard',
      blocks: [{ type: 'faq', title: 'Preguntas frecuentes', items: [] }, { type: 'richText', html: '<p>Hola</p>' }],
    });
    expect(await read('editada')).toMatchObject({ intro: 'Texto escrito por ASUNT.', blocks: [{ title: 'Título escrito por ASUNT' }, {}] });
    await source.query(`DELETE FROM pages WHERE slug IN ('sin-editar', 'editada')`);
  });
});
