import { Role } from '@asunt/contracts';
import { Controller, Get, Module, Param, ParseUUIDPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createCrudController } from '../../core/crud.controller.js';
import { Protected } from '../auth/auth.decorators.js';
import { Page } from './page.entity.js';
import { PagesService } from './pages.service.js';

@Protected(Role.Admin, Role.Editor)
@Controller('admin/preview/pages')
class PagePreviewController {
  constructor(private readonly pages: PagesService) {}

  @Get(':id')
  async preview(@Param('id', ParseUUIDPipe) id: string) {
    return this.pages.toView(await this.pages.get(id), false);
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Page])],
  providers: [PagesService],
  controllers: [createCrudController('pages', PagesService), PagePreviewController],
  exports: [PagesService],
})
export class PagesModule {}
