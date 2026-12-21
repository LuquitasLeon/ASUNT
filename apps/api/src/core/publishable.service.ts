import { PublishStatus } from '@asunt/contracts';
import type { FindOptionsWhere } from 'typeorm';
import type { PublishableEntity } from './base.entity.js';
import { CrudService, type Input } from './crud.service.js';
import { slugify } from './slugify.js';

/** Recursos con dirección propia y estado borrador/publicado. */
export abstract class PublishableService<T extends PublishableEntity> extends CrudService<T> {
  findPublished(where: FindOptionsWhere<T> = {}): Promise<T[]> {
    return this.repository.find({ ...where, status: PublishStatus.Published } as FindOptionsWhere<T>);
  }

  findPublishedBySlug(slug: string): Promise<T | null> {
    return this.repository.findOne({ slug, status: PublishStatus.Published } as FindOptionsWhere<T>);
  }

  protected override async prepare(entity: T, _input: Input, _actorId?: string): Promise<void> {
    entity.slug = await this.uniqueSlug(slugify(entity.slug || entity.title), entity);
  }

  /** Dentro de qué conjunto el slug no puede repetirse. */
  protected slugScope(_entity: T): FindOptionsWhere<T> {
    return {};
  }

  private async uniqueSlug(base: string, entity: T): Promise<string> {
    for (let n = 1; ; n++) {
      const slug = n === 1 ? base : `${base}-${n}`;
      const taken = await this.repository.findOne({ ...this.slugScope(entity), slug } as FindOptionsWhere<T>);
      if (!taken || taken.id === entity.id) return slug;
    }
  }
}
