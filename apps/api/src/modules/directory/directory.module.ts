import { Injectable, Module } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChangeNotifier } from '../../core/change-notifier.js';
import { createCrudController } from '../../core/crud.controller.js';
import { CrudService } from '../../core/crud.service.js';
import { PublishableService } from '../../core/publishable.service.js';
import { Authority, Channel, Document, Plan, Redirect, Setting, Slide } from './directory.entities.js';

/** Recursos simples: solo declaran su entidad, su búsqueda y su orden. */

@Injectable()
export class PlansService extends PublishableService<Plan> {
  constructor(@InjectRepository(Plan) orm: Repository<Plan>, notifier: ChangeNotifier) {
    super('plans', orm, { searchable: ['title'], order: { order: 'ASC' } }, notifier);
  }
}

@Injectable()
export class SlidesService extends PublishableService<Slide> {
  constructor(@InjectRepository(Slide) orm: Repository<Slide>, notifier: ChangeNotifier) {
    super('slides', orm, { searchable: ['title', 'text'], order: { order: 'ASC' } }, notifier);
  }

  /** Lo que muestra la portada: solo lo publicado, en el orden elegido. */
  visible = async () => (await this.findPublished()).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'es'));
}

@Injectable()
export class AuthoritiesService extends CrudService<Authority> {
  constructor(@InjectRepository(Authority) orm: Repository<Authority>, notifier: ChangeNotifier) {
    super('authorities', orm, { searchable: ['name', 'position'], order: { order: 'ASC' } }, notifier);
  }

  all = () => this.repository.find();
}

@Injectable()
export class DocumentsService extends CrudService<Document> {
  constructor(@InjectRepository(Document) orm: Repository<Document>, notifier: ChangeNotifier) {
    super('documents', orm, { searchable: ['title', 'category'], order: { category: 'ASC', order: 'ASC' } }, notifier);
  }

  all = () => this.repository.find();
}

@Injectable()
export class ChannelsService extends CrudService<Channel> {
  constructor(@InjectRepository(Channel) orm: Repository<Channel>, notifier: ChangeNotifier) {
    super('channels', orm, { searchable: ['label', 'group', 'value'], order: { order: 'ASC', label: 'ASC' } }, notifier);
  }

  all = () => this.repository.find();
}

@Injectable()
export class SettingsService extends CrudService<Setting> {
  constructor(@InjectRepository(Setting) orm: Repository<Setting>, notifier: ChangeNotifier) {
    super('settings', orm, { searchable: ['label', 'key'], order: { label: 'ASC' } }, notifier);
  }

  async asRecord(): Promise<Record<string, string>> {
    const settings = await this.repository.find();
    return Object.fromEntries(settings.filter((s) => s.value).map((s) => [s.key, s.value!]));
  }
}

@Injectable()
export class RedirectsService extends CrudService<Redirect> {
  constructor(@InjectRepository(Redirect) orm: Repository<Redirect>, notifier: ChangeNotifier) {
    super('redirects', orm, { searchable: ['from', 'to'], order: { from: 'ASC' } }, notifier);
  }

  async resolve(path: string): Promise<string | null> {
    return (await this.repository.findOne({ from: path }))?.to ?? null;
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Plan, Slide, Authority, Document, Channel, Setting, Redirect])],
  providers: [PlansService, SlidesService, AuthoritiesService, DocumentsService, ChannelsService, SettingsService, RedirectsService],
  controllers: [
    createCrudController('plans', PlansService),
    createCrudController('slides', SlidesService),
    createCrudController('authorities', AuthoritiesService),
    createCrudController('documents', DocumentsService),
    createCrudController('channels', ChannelsService),
    createCrudController('settings', SettingsService),
    createCrudController('redirects', RedirectsService),
  ],
  exports: [PlansService, SlidesService, AuthoritiesService, DocumentsService, ChannelsService, SettingsService, RedirectsService],
})
export class DirectoryModule {}
