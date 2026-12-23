import { PublishStatus, Role, Section, Tone } from '@asunt/contracts';
import type { INestApplicationContext } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AuthoritiesService, ChannelsService, DocumentsService, PlansService, RedirectsService, SettingsService, SlidesService } from '../../modules/directory/directory.module.js';
import { Page } from '../../modules/pages/page.entity.js';
import { PagesService } from '../../modules/pages/pages.service.js';
import { PlacesService, PractitionersService } from '../../modules/places/places.module.js';
import { UsersService } from '../../modules/users/users.service.js';
import { AUTHORITIES, CHANNELS, DOCUMENTS, PLACES, PLANS, PRACTITIONERS, SETTINGS, SLIDES } from './directory.seed.js';
import { HOME, LEGACY_PATHS, type PageSeed, PAGES } from './pages.seed.js';

/** Carga inicial. Cada parte corre solo si su tabla está vacía: nunca pisa lo que editó ASUNT. */
export class Seeder {
  constructor(private readonly app: INestApplicationContext) {}

  async run(): Promise<void> {
    await this.seedAdmin();
    await this.whenEmpty(SettingsService, async (service) => { for (const item of SETTINGS) await service.create(item); });
    await this.whenEmpty(AuthoritiesService, async (service) => { for (const item of AUTHORITIES) await service.create(item); });
    await this.whenEmpty(ChannelsService, async (service) => { for (const item of CHANNELS) await service.create(item); });
    await this.whenEmpty(DocumentsService, async (service) => { for (const item of DOCUMENTS) await service.create(item); });
    await this.whenEmpty(PlansService, async (service) => { for (const item of PLANS) await service.create(item); });
    await this.whenEmpty(SlidesService, async (service) => { for (const item of SLIDES) await service.create(item); });
    await this.whenEmpty(PlacesService, async (service) => {
      const ids = new Map<string, string>();
      for (const item of PLACES) ids.set(item.slug, (await service.create(item)).id);
      const practitioners = this.app.get(PractitionersService, { strict: false });
      for (const { place, ...item } of PRACTITIONERS) await practitioners.create({ ...item, placeId: ids.get(place) });
    });
    await this.whenEmpty(PagesService, async (service) => {
      await this.seedHome();
      for (const [order, page] of PAGES.entries()) await this.seedPage(service, page, null, page.section!, order);
    });
    await this.whenEmpty(RedirectsService, async (service) => { for (const [from, to] of Object.entries(LEGACY_PATHS)) await service.create({ from, to }); });
  }

  private async seedAdmin(): Promise<void> {
    await this.whenEmpty(UsersService, async (users) => {
      const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
      if (!email || !password) throw new Error('Definí ADMIN_EMAIL y ADMIN_PASSWORD para crear el primer usuario');
      await users.create({ name: 'Administrador', email, password, role: Role.Admin, active: true });
    });
  }

  private async seedHome(): Promise<void> {
    const { title, slug, intro } = HOME;
    await this.app.get(DataSource).getRepository(Page).insert({ title, slug, intro, path: '/', section: Section.Home, status: PublishStatus.Published, showInNav: false, blocks: [] });
  }

  private async seedPage(service: PagesService, seed: PageSeed, parentId: string | null, section: Section, navOrder: number): Promise<void> {
    const { children = [], nav = true, tone = Tone.Standard, title, slug, intro = null, blocks = [] } = seed;
    const page = await service.create({ title, slug, intro, blocks, tone, section, parentId, navOrder, showInNav: nav, status: PublishStatus.Published });
    for (const [order, child] of children.entries()) await this.seedPage(service, child, page.id, section, order);
  }

  private async whenEmpty<S extends { list(query: { pageSize: number }): Promise<{ total: number }> }>(type: abstract new (...args: never[]) => S, seed: (service: S) => Promise<void>): Promise<void> {
    const service = this.app.get<S>(type as never, { strict: false });
    if ((await service.list({ pageSize: 1 })).total === 0) await seed(service);
  }
}
