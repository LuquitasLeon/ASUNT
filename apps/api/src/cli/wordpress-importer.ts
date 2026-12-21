import { type Block, PublishStatus, Section, Tone } from '@asunt/contracts';
import type { INestApplicationContext } from '@nestjs/common';
import path from 'node:path';
import { DataSource, type Repository } from 'typeorm';
import { HtmlSanitizer } from '../core/html-sanitizer.js';
import { LEGACY_PATHS } from '../database/seeds/pages.seed.js';
import { Document, Redirect } from '../modules/directory/directory.entities.js';
import { MediaService } from '../modules/media/media.module.js';
import { News } from '../modules/news/news.entity.js';
import { Page } from '../modules/pages/page.entity.js';
import { PagesService } from '../modules/pages/pages.service.js';
import { Place } from '../modules/places/places.entities.js';

interface WpItem {
  id: number;
  slug: string;
  date_gmt: string;
  title: { rendered: string };
  content: { rendered: string };
  featured_media?: number;
}

const ORIGIN = 'https://asunt.org.ar';
const OWN_HOST = /^https?:\/\/(www\.)?asunt\.org\.ar/i;
const BENEFITS = ['alimentacion-nutricion', 'automotor', 'gastronomia', 'belleza', 'hoteleria', 'mascotas', 'hogar', 'opticas', 'libreria'];

/** Trae el contenido del WordPress anterior. Se puede repetir: solo agrega lo que falta. */
export class WordPressImporter {
  private readonly media: MediaService;
  private readonly news: Repository<News>;
  private readonly db: DataSource;
  private readonly downloads = new Map<string, Promise<string | null>>();
  private readonly failed = new Set<string>();
  private newsSlugs = new Set<string>();

  constructor(private readonly app: INestApplicationContext) {
    this.db = app.get(DataSource);
    this.media = app.get(MediaService, { strict: false });
    this.news = this.db.getRepository(News);
  }

  async run(): Promise<void> {
    const [posts, pages] = await Promise.all([this.fetchAll('posts'), this.fetchAll('pages')]);
    this.newsSlugs = new Set(posts.map((post) => post.slug));
    await this.importNews(posts);
    await this.importBenefits(pages);
    await this.importDisabilityRules(pages);
    await this.localizeFiles();
    console.log(`Noticias en el sitio anterior: ${posts.length} · importadas en total: ${await this.news.countBy({})} · archivos que no existen más: ${this.failed.size}`);
    if (process.env.DEBUG) for (const url of this.failed) console.log('  ', url);
  }

  private async importNews(posts: WpItem[]): Promise<void> {
    const known = new Set((await this.news.find({ select: { id: true, legacyId: true } })).map((n) => n.legacyId));
    const pending = posts.filter((post) => !known.has(post.id));
    const covers = await this.fetchCovers(pending);
    await this.pool(pending, 6, async (post) => {
      const coverSource = covers.get(post.featured_media ?? 0) ?? null;
      const coverUrl = coverSource ? await this.localize(coverSource) : null;
      const html = await this.convert(post.content.rendered, coverUrl);
      await this.news.insert({
        legacyId: post.id,
        slug: post.slug,
        title: HtmlSanitizer.toText(this.decode(post.title.rendered)).slice(0, 500),
        excerpt: HtmlSanitizer.toText(html).slice(0, 220) || null,
        html,
        coverUrl,
        publishedAt: new Date(`${post.date_gmt}Z`),
        status: PublishStatus.Published,
      });
    });
  }

  /** Convierte el HTML de WordPress: quita restos de plugins, baja los archivos y corrige enlaces. */
  private async convert(source: string, coverUrl: string | null): Promise<string> {
    let html = HtmlSanitizer.clean(source.replace(/\[\/?[a-z_]+(?:\s[^\]]*)?\]/gi, ''));
    const urls = [...new Set([...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1]!))];
    for (const raw of urls) {
      const target = await this.rewrite(raw.replace(/&amp;/g, '&'));
      if (target !== raw) html = html.replaceAll(`"${raw}"`, `"${target}"`);
    }
    // La imagen principal ya se muestra arriba: no se repite dentro del texto.
    if (coverUrl) html = html.replace(new RegExp(`<img[^>]*src="${coverUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`), '');
    return HtmlSanitizer.clean(html.replace(/<img[^>]*src=""[^>]*>/g, ''));
  }

  private async rewrite(url: string): Promise<string> {
    if (!OWN_HOST.test(url)) return url;
    if (url.includes('/wp-content/')) return (await this.localize(url)) ?? '';
    const pathname = new URL(url).pathname.replace(/\/+$/, '') || '/';
    if (this.newsSlugs.has(pathname.slice(1))) return `/noticias/${pathname.slice(1)}`;
    return LEGACY_PATHS[pathname] ?? (pathname === '/' ? '/' : url);
  }

  private async importBenefits(pages: WpItem[]): Promise<void> {
    const service = this.app.get(PagesService, { strict: false });
    if (await this.db.getRepository(Page).existsBy({ path: '/beneficios' })) return;
    const blocks: Block[] = [];
    for (const slug of BENEFITS) {
      const page = pages.find((item) => item.slug === slug);
      if (!page) continue;
      const title = HtmlSanitizer.toText(this.decode(page.title.rendered));
      const sources = [...page.content.rendered.matchAll(/<img[^>]*src="([^"]+)"/g)].map((match) => match[1]!);
      const images: { src: string; alt: string }[] = [];
      for (const source of sources) {
        const src = await this.localize(source);
        const shop = path.parse(new URL(source).pathname).name.replace(/-\d+x\d+$/, '').replace(/^flyers?-(descuentos?-)?/i, '').replace(/[-_\d]+/g, ' ').trim();
        if (src) images.push({ src, alt: `Promoción de ${title}: ${shop}` });
      }
      if (images.length) blocks.push({ type: 'gallery', title, images });
      for (const from of [`/${slug}`]) await this.redirect(from, '/beneficios');
    }
    await service.create({
      title: 'Beneficios y promociones', slug: 'beneficios', section: Section.Members, tone: Tone.Standard, showInNav: false, status: PublishStatus.Published, blocks,
      intro: 'Descuentos exclusivos para afiliados en comercios de la provincia. Presentá tu credencial.',
    });
  }

  private async importDisabilityRules(pages: WpItem[]): Promise<void> {
    const repository = this.db.getRepository(Page);
    const parent = await repository.findOneBy({ path: '/prestaciones/planes/discapacidad' });
    const source = pages.find((item) => item.slug === 'normas-de-autorizacion-de-practicas-prestacionales');
    if (!parent || !source || (await repository.existsBy({ parentId: parent.id }))) return;
    const page = await this.app.get(PagesService, { strict: false }).create({
      title: 'Normas de autorización de prácticas', slug: 'normas-de-autorizacion', parentId: parent.id, section: Section.Services, tone: Tone.Sober, showInNav: false, status: PublishStatus.Published,
      intro: 'Documentación y plazos para solicitar o continuar una prestación.',
      blocks: [{ type: 'richText', html: await this.convert(source.content.rendered, null) }],
    });
    await this.redirect(`/${source.slug}`, page.path);
  }

  /** Pasa a nuestro servidor los archivos que la carga inicial todavía apunta al sitio viejo. */
  private async localizeFiles(): Promise<void> {
    const documents = this.db.getRepository(Document);
    await this.pool((await documents.find()).filter((d) => OWN_HOST.test(d.url)), 4, async (document) => {
      const url = await this.localize(document.url);
      if (url) await documents.update(document.id, { url });
      else console.warn(`No se pudo descargar el documento "${document.title}"`);
    });
    const places = this.db.getRepository(Place);
    for (const place of await places.find()) {
      if (!place.scheduleSources.some((source) => OWN_HOST.test(source.url))) continue;
      place.scheduleSources = await Promise.all(place.scheduleSources.map(async (source) => ({ ...source, url: (await this.localize(source.url)) ?? source.url })));
      await places.save(place);
    }
  }

  private async redirect(from: string, to: string): Promise<void> {
    await this.db.getRepository(Redirect).upsert({ from, to }, ['from']);
  }

  /** Baja un archivo una sola vez y devuelve su nueva dirección. Prefiere la imagen sin recortar. */
  private localize(source: string): Promise<string | null> {
    const absolute = source.replace(OWN_HOST, ORIGIN);
    const original = absolute.replace(/-\d+x\d+(\.\w+)$/, '$1');
    let task = this.downloads.get(original);
    if (!task) {
      task = this.firstAvailable([...new Set([original, this.doubleEncoded(original), absolute, this.doubleEncoded(absolute)])]);
      task = task.then((url) => { if (!url) this.failed.add(absolute); return url; });
      this.downloads.set(original, task);
    }
    return task;
  }

  private async firstAvailable(urls: string[]): Promise<string | null> {
    for (const url of urls) {
      const found = await this.download(url);
      if (found) return found;
    }
    return null;
  }

  /** El servidor viejo guardó algunos nombres con acentos codificados dos veces ("ó" como "Ã³"). */
  private doubleEncoded(url: string): string {
    const plain = decodeURI(url);
    return encodeURI([...plain].map((c) => (c.charCodeAt(0) > 127 ? new TextDecoder('windows-1252').decode(new TextEncoder().encode(c)) : c)).join(''));
  }

  private async download(url: string): Promise<string | null> {
    const existing = await this.media.findBySource(url);
    if (existing) return existing.url;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
        if (response.status === 404) return null;
        if (!response.ok) throw new Error(String(response.status));
        const data = Buffer.from(await response.arrayBuffer());
        return (await this.media.store(data, decodeURIComponent(path.basename(new URL(url).pathname)), url)).url;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
      }
    }
    return null;
  }

  private async fetchCovers(posts: WpItem[]): Promise<Map<number, string>> {
    const ids = [...new Set(posts.map((post) => post.featured_media).filter((id): id is number => !!id))];
    const covers = new Map<number, string>();
    const chunks = Array.from({ length: Math.ceil(ids.length / 100) }, (_, i) => ids.slice(i * 100, (i + 1) * 100));
    await Promise.all(chunks.map(async (chunk) => {
      const items = await this.api<{ id: number; source_url: string }[]>(`media?per_page=100&_fields=id,source_url&include=${chunk.join(',')}`);
      for (const item of items.data) covers.set(item.id, item.source_url);
    }));
    return covers;
  }

  private async fetchAll(type: 'posts' | 'pages'): Promise<WpItem[]> {
    const url = (page: number) => `${type}?per_page=100&page=${page}&_fields=id,slug,date_gmt,title,content,featured_media`;
    const first = await this.api<WpItem[]>(url(1));
    const rest = await Promise.all(Array.from({ length: first.pages - 1 }, (_, i) => this.api<WpItem[]>(url(i + 2))));
    return [...first.data, ...rest.flatMap((page) => page.data)];
  }

  private async api<T>(query: string): Promise<{ data: T; pages: number }> {
    const response = await fetch(`${ORIGIN}/wp-json/wp/v2/${query}`, { signal: AbortSignal.timeout(90_000) });
    if (!response.ok) throw new Error(`El sitio anterior respondió ${response.status}`);
    return { data: (await response.json()) as T, pages: Number(response.headers.get('x-wp-totalpages') ?? 1) };
  }

  private decode(text: string): string {
    return text.replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code))).replace(/&#x([\da-f]+);/gi, (_, code: string) => String.fromCodePoint(Number.parseInt(code, 16)));
  }

  private async pool<T>(items: T[], size: number, work: (item: T) => Promise<void>): Promise<void> {
    const queue = [...items];
    await Promise.all(Array.from({ length: size }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) await work(item);
    }));
  }
}
