import { type FieldDef, FieldValidator, findResource, type Paginated, type ResourceDef, validateBlocks } from '@asunt/contracts';
import { BadRequestException, ConflictException } from '@nestjs/common';
import type { DeepPartial, Repository } from 'typeorm';
import type { BaseEntity } from './base.entity.js';
import { BaseRepository, type ListQuery, type RepositoryOptions } from './base.repository.js';
import type { ChangeNotifier } from './change-notifier.js';
import { HtmlSanitizer } from './html-sanitizer.js';

export type Input = Record<string, unknown>;

/**
 * Alta, baja, modificación y listado de cualquier recurso.
 * Los campos permitidos y sus reglas salen de la definición en @asunt/contracts;
 * cada módulo solo sobrescribe `prepare` o `beforeRemove` si necesita algo propio.
 */
export abstract class CrudService<T extends BaseEntity> {
  readonly resource: ResourceDef;
  protected readonly repository: BaseRepository<T>;

  protected constructor(
    resourceName: string,
    orm: Repository<T>,
    options: RepositoryOptions<T>,
    private readonly notifier: ChangeNotifier,
  ) {
    const resource = findResource(resourceName);
    if (!resource) throw new Error(`Recurso sin definir: ${resourceName}`);
    this.resource = resource;
    this.repository = new BaseRepository(orm, options);
  }

  async list(query: ListQuery): Promise<Paginated<T>> {
    return this.repository.paginate(query);
  }

  get(id: string): Promise<T> {
    return this.repository.getById(id);
  }

  async create(input: Input, actorId?: string): Promise<T> {
    const entity = this.repository.create({} as DeepPartial<T>);
    return this.persist(entity, input, 'create', actorId);
  }

  async update(id: string, input: Input, actorId?: string): Promise<T> {
    return this.persist(await this.get(id), input, 'update', actorId);
  }

  async remove(id: string, actorId?: string): Promise<void> {
    const entity = await this.get(id);
    await this.beforeRemove(entity, actorId);
    await this.repository.remove(entity);
    await this.notifier.notify({ resource: this.resource.name, action: 'delete', entityId: id, actorId });
  }

  /** Punto de extensión: completa o verifica la entidad antes de guardarla. */
  protected async prepare(_entity: T, _input: Input, _actorId?: string): Promise<void> {}

  /** Punto de extensión: impide un borrado inválido. */
  protected async beforeRemove(_entity: T, _actorId?: string): Promise<void> {}

  private async persist(entity: T, input: Input, action: 'create' | 'update', actorId?: string): Promise<T> {
    Object.assign(entity, this.accept(input));
    const errors = FieldValidator.validate(this.resource.fields, entity as unknown as Input);
    if (errors.length) throw new BadRequestException(errors);
    await this.prepare(entity, input, actorId);
    const saved = await this.repository.save(entity).catch((error: { code?: string }) => {
      if (error.code === '23505') throw new ConflictException('Ya existe un elemento con ese dato');
      if (error.code === '23503') throw new BadRequestException('El elemento relacionado no existe');
      throw error;
    });
    await this.notifier.notify({ resource: this.resource.name, action, entityId: saved.id, actorId });
    return saved;
  }

  /** Se queda solo con los campos declarados y limpia el HTML. */
  private accept(input: Input): Input {
    const data: Input = {};
    for (const field of this.resource.fields) {
      if (!(field.name in input) || field.type === 'password') continue;
      data[field.name] = this.normalize(field, input[field.name]);
    }
    return data;
  }

  private normalize(field: FieldDef, value: unknown): unknown {
    if (field.type === 'blocks') {
      const errors = validateBlocks(value);
      if (errors.length) throw new BadRequestException(errors);
      return HtmlSanitizer.cleanBlocks(value as Input[]);
    }
    if (field.type === 'html') return typeof value === 'string' ? HtmlSanitizer.clean(value) : '';
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed === '') return null;
      if (field.type === 'datetime' && !Number.isNaN(Date.parse(trimmed))) return new Date(trimmed).toISOString();
      return trimmed;
    }
    // Un campo vacío y opcional usa el valor por defecto de la base.
    if (value === null && ['number', 'boolean', 'hours', 'list'].includes(field.type)) return undefined;
    return value;
  }
}
