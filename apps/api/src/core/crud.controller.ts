import { findResource, Role } from '@asunt/contracts';
import { Body, Controller, Delete, Get, HttpCode, Inject, Param, ParseUUIDPipe, Post, Put, Query, type Type } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, Protected, type SessionUser } from '../modules/auth/auth.decorators.js';
import type { BaseEntity } from './base.entity.js';
import type { CrudService, Input } from './crud.service.js';

/** Fabrica el controlador del panel para un recurso. Cada módulo lo usa en una línea. */
export function createCrudController<T extends BaseEntity>(name: string, service: Type<CrudService<T>>): Type<unknown> {
  const roles = findResource(name)?.adminOnly ? [Role.Admin] : [Role.Admin, Role.Editor];

  @ApiTags(name)
  @Protected(...roles)
  @Controller(`admin/${name}`)
  class CrudController {
    constructor(@Inject(service) private readonly crud: CrudService<T>) {}

    @Get()
    list(@Query('page') page?: string, @Query('pageSize') pageSize?: string, @Query('q') q?: string) {
      return this.crud.list({ page: Number(page), pageSize: Number(pageSize), q: typeof q === 'string' ? q : undefined });
    }

    @Get(':id')
    get(@Param('id', ParseUUIDPipe) id: string) {
      return this.crud.get(id);
    }

    @Post()
    create(@Body() body: object, @CurrentUser() user: SessionUser) {
      return this.crud.create((body ?? {}) as Input, user.id);
    }

    @Put(':id')
    update(@Param('id', ParseUUIDPipe) id: string, @Body() body: object, @CurrentUser() user: SessionUser) {
      return this.crud.update(id, (body ?? {}) as Input, user.id);
    }

    @Delete(':id')
    @HttpCode(204)
    remove(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: SessionUser) {
      return this.crud.remove(id, user.id);
    }
  }

  Object.defineProperty(CrudController, 'name', { value: `${name}CrudController` });
  return CrudController;
}
