import { type NewsSummary, type Paginated, PublishStatus } from '@asunt/contracts';
import { Injectable, Module } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { foldSql, foldText } from '../../core/base.repository.js';
import { ChangeNotifier } from '../../core/change-notifier.js';
import { createCrudController } from '../../core/crud.controller.js';
import type { Input } from '../../core/crud.service.js';
import { HtmlSanitizer } from '../../core/html-sanitizer.js';
import { PublishableService } from '../../core/publishable.service.js';
import { News } from './news.entity.js';

export interface NewsFilter {
  page: number;
  pageSize: number;
  q?: string;
  year?: number;
}

@Injectable()
export class NewsService extends PublishableService<News> {
  constructor(
    @InjectRepository(News) private readonly orm: Repository<News>,
    notifier: ChangeNotifier,
  ) {
    super('news', orm, { searchable: ['title'], order: { publishedAt: 'DESC' } }, notifier);
  }

  /** Lo ya publicado: una fecha futura queda programada. */
  private visible() {
    return this.orm
      .createQueryBuilder('n')
      .select(['n.id', 'n.title', 'n.slug', 'n.status', 'n.seoDescription', 'n.excerpt', 'n.coverUrl', 'n.publishedAt'])
      .where('n.status = :status AND n.publishedAt <= now()', { status: PublishStatus.Published });
  }

  async archive({ page, pageSize, q, year }: NewsFilter): Promise<Paginated<NewsSummary>> {
    const builder = this.visible().orderBy('n.publishedAt', 'DESC');
    if (q) builder.andWhere(`(${foldSql('n.title')} LIKE :q OR ${foldSql('n.html')} LIKE :q)`, { q: `%${foldText(q)}%` });
    if (year) builder.andWhere(`date_part('year', n.publishedAt AT TIME ZONE 'America/Argentina/Tucuman') = :year`, { year });
    const [items, total] = await builder.skip((page - 1) * pageSize).take(pageSize).getManyAndCount();
    return { items: items as unknown as NewsSummary[], total, page, pageSize };
  }

  async years(): Promise<number[]> {
    const rows = await this.orm
      .createQueryBuilder('n')
      .select(`DISTINCT date_part('year', n.publishedAt AT TIME ZONE 'America/Argentina/Tucuman')::int`, 'year')
      .where('n.status = :status AND n.publishedAt <= now()', { status: PublishStatus.Published })
      .orderBy('year', 'DESC')
      .getRawMany<{ year: number }>();
    return rows.map((row) => row.year);
  }

  async visibleBySlug(slug: string): Promise<News | null> {
    const news = await this.findPublishedBySlug(slug);
    return news && new Date(news.publishedAt) <= new Date() ? news : null;
  }

  protected override async prepare(news: News, input: Input, actorId?: string): Promise<void> {
    await super.prepare(news, input, actorId);
    news.html ??= '';
    news.excerpt ||= HtmlSanitizer.toText(news.html).slice(0, 220) || null;
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([News])],
  providers: [NewsService],
  controllers: [createCrudController('news', NewsService)],
  exports: [NewsService],
})
export class NewsModule {}
