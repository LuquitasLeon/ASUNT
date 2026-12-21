import type { Paginated } from '@asunt/contracts';
import { NotFoundException } from '@nestjs/common';
import type { DeepPartial, FindOptionsOrder, FindOptionsRelations, FindOptionsWhere, Repository } from 'typeorm';
import type { BaseEntity } from './base.entity.js';

export interface ListQuery {
  page?: number;
  pageSize?: number;
  q?: string;
}

export interface RepositoryOptions<T> {
  searchable: (keyof T & string)[];
  order: FindOptionsOrder<T>;
  relations?: FindOptionsRelations<T>;
}

/** Incluye mayúsculas: según el idioma de la base, lower() puede no tocar las acentuadas. */
const ACCENTS = ['áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunaeiouun'] as const;
export const foldSql = (expression: string) => `translate(lower(${expression}), '${ACCENTS[0]}', '${ACCENTS[1]}')`;
export const foldText = (text: string) =>
  [...text.toLowerCase()].map((c) => ACCENTS[1][ACCENTS[0].indexOf(c)] ?? c).join('').replace(/[\\%_]/g, '\\$&');

/** Acceso a datos común a todas las entidades: paginado, búsqueda sin acentos y errores uniformes. */
export class BaseRepository<T extends BaseEntity> {
  static readonly MAX_PAGE_SIZE = 500;

  constructor(
    readonly orm: Repository<T>,
    private readonly options: RepositoryOptions<T>,
  ) {}

  async paginate(query: ListQuery): Promise<Paginated<T>> {
    const page = Math.max(1, Math.trunc(query.page || 1));
    const pageSize = Math.min(BaseRepository.MAX_PAGE_SIZE, Math.max(1, Math.trunc(query.pageSize || 20)));
    const builder = this.orm.createQueryBuilder('e');
    const term = query.q?.trim().slice(0, 100);
    if (term) {
      const match = this.options.searchable.map((column) => `${foldSql(`e."${column}"`)} LIKE :term`).join(' OR ');
      builder.where(`(${match})`, { term: `%${foldText(term)}%` });
    }
    for (const [column, direction] of Object.entries(this.options.order)) {
      builder.addOrderBy(`e.${column}`, direction as 'ASC' | 'DESC');
    }
    const [items, total] = await builder.skip((page - 1) * pageSize).take(pageSize).getManyAndCount();
    return { items, total, page, pageSize };
  }

  find(where: FindOptionsWhere<T> = {}): Promise<T[]> {
    return this.orm.find({ where, order: this.options.order, relations: this.options.relations });
  }

  findOne(where: FindOptionsWhere<T>): Promise<T | null> {
    return this.orm.findOne({ where, relations: this.options.relations });
  }

  async getById(id: string): Promise<T> {
    const entity = await this.findOne({ id } as FindOptionsWhere<T>);
    if (!entity) throw new NotFoundException('No encontramos ese elemento');
    return entity;
  }

  create(data: DeepPartial<T>): T {
    return this.orm.create(data);
  }

  save(entity: T): Promise<T> {
    return this.orm.save(entity);
  }

  async remove(entity: T): Promise<void> {
    await this.orm.remove(entity);
  }
}
