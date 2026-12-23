import { PublishStatus, type SearchHit } from '@asunt/contracts';
import { Controller, Get, Injectable, Module, NotFoundException, Param, Query, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { DataSource } from 'typeorm';
import { foldSql, foldText } from '../../core/base.repository.js';
import { AuthoritiesService, ChannelsService, DirectoryModule, DocumentsService, PlansService, RedirectsService, SettingsService, SlidesService } from '../directory/directory.module.js';
import { NewsModule, NewsService } from '../news/news.module.js';
import { PagesModule } from '../pages/pages.module.js';
import { PagesService } from '../pages/pages.service.js';
import { PlacesModule, PlacesService } from '../places/places.module.js';

@Injectable()
export class SearchService {
  constructor(private readonly db: DataSource) {}

  /** Especialidades (también por apellido), páginas y noticias, en ese orden; dentro de cada grupo, lo que coincide en el título va arriba. */
  async search(query: string): Promise<SearchHit[]> {
    const term = foldText(query.trim().slice(0, 80));
    if (term.length < 2) return [];
    return this.db.query<SearchHit[]>(
      `SELECT title, path, excerpt, kind FROM (
         (SELECT specialty AS title, '/prestaciones/centros-medicos?especialidad=' || split_part(specialty, ' y ', 1) AS path,
                 string_agg(DISTINCT name, ', ') AS excerpt, 'specialty' AS kind, -1 AS grp, 0 AS rank, now() AS at
            FROM practitioners
           WHERE "placeId" IN (SELECT id FROM places WHERE status = $2)
           GROUP BY specialty
          HAVING ${foldSql('specialty')} LIKE $1 OR ${foldSql(`string_agg(name, ' ')`)} LIKE $1
           ORDER BY specialty LIMIT 4)
         UNION ALL
         (SELECT title, path, intro AS excerpt, 'page' AS kind, 0 AS grp,
                 CASE WHEN ${foldSql('title')} LIKE $1 THEN 0 ELSE 1 END AS rank, now() AS at
            FROM pages WHERE status = $2 AND path <> '/'
             AND (${foldSql('title')} LIKE $1 OR ${foldSql(`coalesce(intro, '')`)} LIKE $1
                  OR ${foldSql(`(SELECT coalesce(string_agg((b - 'note')::text, ' '), '') FROM jsonb_array_elements(blocks) b)`)} LIKE $1)
           ORDER BY rank, title LIMIT 8)
         UNION ALL
         (SELECT title, '/noticias/' || slug, excerpt, 'news', 1,
                 CASE WHEN ${foldSql('title')} LIKE $1 THEN 0 ELSE 1 END, "publishedAt"
            FROM news WHERE status = $2 AND "publishedAt" <= now()
             AND (${foldSql('title')} LIKE $1 OR ${foldSql('html')} LIKE $1)
           ORDER BY 6, "publishedAt" DESC LIMIT 6)
       ) hits ORDER BY grp, rank, at DESC`,
      [`%${term}%`, PublishStatus.Published],
    );
  }
}

/** Todo lo que lee el sitio público. Solo devuelve contenido publicado. */
@Controller('site')
class SiteController {
  constructor(
    private readonly pages: PagesService,
    private readonly news: NewsService,
    private readonly places: PlacesService,
    private readonly plans: PlansService,
    private readonly slides: SlidesService,
    private readonly authorities: AuthoritiesService,
    private readonly documents: DocumentsService,
    private readonly channels: ChannelsService,
    private readonly settings: SettingsService,
    private readonly redirects: RedirectsService,
    private readonly searcher: SearchService,
  ) {}

  @Get('navigation')
  navigation() {
    return this.pages.navigation();
  }

  @Get('page')
  async page(@Query('path') path: string) {
    return this.found(await this.pages.viewByPath(String(path)));
  }

  @Get('paths')
  async paths() {
    return (await this.pages.findPublished()).map(({ path, updatedAt }) => ({ path, updatedAt }));
  }

  @Get('news')
  archive(@Query('page') page?: string, @Query('pageSize') pageSize?: string, @Query('q') q?: string, @Query('year') year?: string) {
    const integer = (value: string | undefined, fallback: number, max: number) => Math.min(max, Math.max(1, Math.trunc(Number(value)) || fallback));
    return this.news.archive({
      page: integer(page, 1, 10_000),
      pageSize: integer(pageSize, 12, 500),
      q: typeof q === 'string' && q.trim() ? q.trim().slice(0, 80) : undefined,
      year: year ? integer(year, new Date().getFullYear(), 9999) : undefined,
    });
  }

  @Get('news-years')
  years() {
    return this.news.years();
  }

  @Get('news/:slug')
  async article(@Param('slug') slug: string) {
    const { legacyId: _, ...news } = this.found(await this.news.visibleBySlug(slug));
    return news;
  }

  @Get('places')
  placesList() {
    return this.places.published();
  }

  @Get('slides')
  slidesList() {
    return this.slides.visible();
  }

  @Get('plans')
  plansList() {
    return this.plans.findPublished();
  }

  @Get('authorities')
  authoritiesList() {
    return this.authorities.all();
  }

  @Get('documents')
  documentsList() {
    return this.documents.all();
  }

  @Get('channels')
  channelsList() {
    return this.channels.all();
  }

  @Get('settings')
  settingsRecord() {
    return this.settings.asRecord();
  }

  @Get('redirect')
  async redirect(@Query('path') path: string) {
    const known = await this.redirects.resolve(String(path));
    // En el sitio anterior las noticias colgaban de la raíz.
    const slug = /^\/([a-z0-9-]+)$/.exec(String(path))?.[1];
    return { to: known ?? (slug && (await this.news.visibleBySlug(slug)) ? `/noticias/${slug}` : null) };
  }

  @Get('search')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  search(@Query('q') q?: string) {
    return this.searcher.search(typeof q === 'string' ? q : '');
  }

  private found<T>(value: T | null): T {
    if (!value) throw new NotFoundException('No encontramos esa página');
    return value;
  }
}

@Module({
  imports: [PagesModule, NewsModule, PlacesModule, DirectoryModule],
  providers: [SearchService],
  controllers: [SiteController],
})
export class SiteModule {}
