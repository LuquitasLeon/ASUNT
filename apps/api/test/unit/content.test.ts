import { validateBlocks } from '@asunt/contracts';
import { describe, expect, it } from 'vitest';
import { foldText } from '../../src/core/base.repository.js';
import { HtmlSanitizer } from '../../src/core/html-sanitizer.js';
import { slugify } from '../../src/core/slugify.js';
import { PRACTITIONERS, PLACES } from '../../src/database/seeds/directory.seed.js';
import { type PageSeed, PAGES } from '../../src/database/seeds/pages.seed.js';

describe('HtmlSanitizer', () => {
  it('quita código y atributos peligrosos', () => {
    const html = HtmlSanitizer.clean('<p onclick="x()">Hola<script>alert(1)</script></p><a href="javascript:x()">link</a><iframe src="https://evil.test"></iframe>');
    expect(html).toContain('<p>Hola</p>');
    expect(html).not.toMatch(/script|onclick|evil/);
  });

  it('abre los enlaces externos aparte y conserva los internos', () => {
    expect(HtmlSanitizer.clean('<a href="https://unt.edu.ar">UNT</a>')).toContain('rel="noopener noreferrer"');
    expect(HtmlSanitizer.clean('<a href="/noticias">Noticias</a>')).toBe('<a href="/noticias">Noticias</a>');
  });

  it('descarta párrafos vacíos y conserva los que tienen imagen', () => {
    expect(HtmlSanitizer.clean('<p>&nbsp;</p><p><img src="/media/a.webp"></p>')).toMatch(/^<p><img/);
  });
});

describe('texto', () => {
  it('genera direcciones limpias', () => {
    expect(slugify('¿Para qué sirve el Token?')).toBe('para-que-sirve-el-token');
    expect(slugify('¡¿?!')).toBe('sin-titulo');
  });
  it('busca sin acentos y escapa comodines', () => {
    expect(foldText('CARDIOLOGÍA 100%')).toBe('cardiologia 100\\%');
  });
});

describe('contenido inicial', () => {
  const flat = (pages: PageSeed[], base = ''): { path: string; page: PageSeed }[] =>
    pages.flatMap((page) => [{ path: `${base}/${page.slug}`, page }, ...flat(page.children ?? [], `${base}/${page.slug}`)]);
  const pages = flat(PAGES);

  it('respeta el sitemap entregado por ASUNT', () => {
    const tree = (nodes: PageSeed[]): unknown[] => nodes.map((n) => (n.children?.length ? [n.title, tree(n.children)] : n.title));
    expect(tree(PAGES)).toEqual([
      ['Afiliados', ['Afiliaciones', 'Reafiliación', 'Jubilados', 'Estudiantes', 'Adherentes', ['Autorizaciones', ['Consultas médicas', 'Prácticas', 'Medicamentos']], 'App', 'Telemedicina']],
      ['Prestaciones', ['Centros médicos', 'Farmacias', 'Laboratorio', 'Óptica', 'Prestadores externos', ['Planes', ['PAS', 'Joven', 'Discapacidad', 'Enfermedades crónicas']], 'Clínicas y sanatorios', 'Sepelio', 'Emergencias', ['Cobertura nacional', ['Universal Assistance', 'Reciprocidad COSUN']]]],
      ['Prestadores', ['Validaciones', 'Afiliados activos', 'Facturación', 'Tutoriales', 'Contacto']],
      ['Institucional', ['Autoridades', ['Acción social', ['Reglamento', 'Estatuto', 'Historia']]]],
      ['Noticias', ['Novedades ASUNT', 'Archivo']],
      ['Contacto', ['Números de WhatsApp', 'Redes sociales', 'Comunicate con nosotros', 'Mail de contacto de ASUNT']],
    ]);
  });

  it('tiene bloques válidos y enlaces internos que existen', () => {
    const paths = new Set(pages.map((p) => p.path));
    for (const { path, page } of pages) {
      expect(validateBlocks(page.blocks ?? []), path).toEqual([]);
      for (const [, href] of JSON.stringify(page.blocks ?? []).matchAll(/"href":"(\/[^"]+)"/g)) expect(paths, `${path} → ${href}`).toContain(href);
    }
  });

  it('asigna cada profesional a un centro y con horario dentro de la semana', () => {
    const slugs = new Set(PLACES.map((p) => p.slug));
    expect(PRACTITIONERS).toHaveLength(46);
    for (const item of PRACTITIONERS) {
      expect(slugs).toContain(item.place);
      expect(Object.keys(item.hours).length, item.name).toBeGreaterThan(0);
    }
  });
});
