import type { NavNode, PageView } from '@asunt/contracts';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type FindOptionsWhere, IsNull, Repository } from 'typeorm';
import { ChangeNotifier } from '../../core/change-notifier.js';
import type { Input } from '../../core/crud.service.js';
import { PublishableService } from '../../core/publishable.service.js';
import { Page } from './page.entity.js';

@Injectable()
export class PagesService extends PublishableService<Page> {
  constructor(
    @InjectRepository(Page) private readonly orm: Repository<Page>,
    notifier: ChangeNotifier,
  ) {
    super('pages', orm, { searchable: ['title', 'path'], order: { path: 'ASC' } }, notifier);
  }

  /** Árbol del menú. Una rama sin publicar oculta todo lo que cuelga de ella. */
  async navigation(): Promise<NavNode[]> {
    const pages = await this.orm.find({
      select: { id: true, title: true, path: true, section: true, parentId: true },
      where: { status: 'published' as never, showInNav: true },
      order: { navOrder: 'ASC', title: 'ASC' },
    });
    const build = (parentId: string | null): NavNode[] =>
      pages.filter((p) => p.parentId === parentId && p.path !== '/').map((p) => ({ title: p.title, path: p.path, section: p.section, children: build(p.id) }));
    return build(null);
  }

  async viewByPath(path: string): Promise<PageView | null> {
    const [page] = await this.findPublished({ path });
    return page ? this.toView(page, true) : null;
  }

  /** Vista completa para el sitio. Las notas internas no salen de la API pública. */
  async toView(page: Page, onlyPublished: boolean): Promise<PageView> {
    const breadcrumbs: PageView['breadcrumbs'] = [];
    for (let parentId = page.parentId; parentId; ) {
      const parent = await this.get(parentId);
      if (onlyPublished && parent.status !== 'published') break;
      breadcrumbs.unshift({ title: parent.title, path: parent.path });
      parentId = parent.parentId;
    }
    const children = await this.orm.find({
      where: { parentId: page.id, status: 'published' as never },
      order: { navOrder: 'ASC', title: 'ASC' },
    });
    const { createdAt: _c, updatedAt: _u, parent: _p, ...data } = page;
    return {
      ...data,
      blocks: page.blocks.map((block) => (block.type === 'pending' ? { type: 'pending', channelGroup: block.channelGroup } : block)),
      breadcrumbs,
      children: children.map(({ title, path, intro }) => ({ title, path, intro })),
    };
  }

  protected override slugScope(page: Page): FindOptionsWhere<Page> {
    return { parentId: page.parentId ?? IsNull() };
  }

  protected override async prepare(page: Page, input: Input, actorId?: string): Promise<void> {
    if (page.path === '/') {
      page.slug = 'inicio';
      page.parentId = null;
      return;
    }
    page.parentId ??= null;
    page.blocks ??= [];
    await super.prepare(page, input, actorId);
    const parent = page.parentId ? await this.get(page.parentId) : null;
    for (let ancestor = parent; ancestor; ancestor = ancestor.parentId ? await this.get(ancestor.parentId) : null) {
      if (ancestor.id === page.id) throw new BadRequestException('Una página no puede estar dentro de sí misma');
    }
    const previous = page.path;
    page.path = `${parent && parent.path !== '/' ? parent.path : ''}/${page.slug}`;
    if (page.id && previous !== page.path) await this.moveDescendants(previous, page.path);
  }

  protected override async beforeRemove(page: Page): Promise<void> {
    if (page.path === '/') throw new BadRequestException('La página de inicio no se puede eliminar');
    if (await this.orm.existsBy({ parentId: page.id })) {
      throw new BadRequestException('Primero mové o eliminá las páginas que están dentro de esta');
    }
  }

  private async moveDescendants(from: string, to: string): Promise<void> {
    await this.orm
      .createQueryBuilder()
      .update()
      .set({ path: () => ':to || substr("path", :start)' })
      .where('starts_with("path", :prefix)')
      .setParameters({ to, start: from.length + 1, prefix: `${from}/` })
      .execute();
  }
}
