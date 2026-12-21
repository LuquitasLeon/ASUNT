import { type Paginated, Role } from '@asunt/contracts';
import { BadRequestException, Controller, Delete, Get, HttpCode, Injectable, Module, Param, ParseUUIDPipe, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { fileTypeFromBuffer } from 'file-type';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';
import { Column, Entity, Repository } from 'typeorm';
import { BaseEntity } from '../../core/base.entity.js';
import { BaseRepository, type ListQuery } from '../../core/base.repository.js';
import { slugify } from '../../core/slugify.js';
import { Protected } from '../auth/auth.decorators.js';
import { LocalStorageProvider, StorageProvider } from './storage.js';

@Entity('media')
export class Media extends BaseEntity {
  @Column()
  filename: string;

  @Column({ unique: true })
  url: string;

  @Column()
  mimeType: string;

  @Column({ type: 'int' })
  size: number;

  /** Dirección de origen si vino del sitio anterior; evita bajarlo dos veces. */
  @Column({ type: 'varchar', nullable: true, unique: true })
  sourceUrl: string | null;
}

const IMAGES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const FILES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

@Injectable()
export class MediaService {
  static readonly MAX_BYTES = 15 * 1024 * 1024;
  static readonly MAX_WIDTH = 1920;
  private readonly repository: BaseRepository<Media>;

  constructor(
    @InjectRepository(Media) orm: Repository<Media>,
    private readonly storage: StorageProvider,
  ) {
    this.repository = new BaseRepository(orm, { searchable: ['filename'], order: { createdAt: 'DESC' } });
  }

  list(query: ListQuery): Promise<Paginated<Media>> {
    return this.repository.paginate(query);
  }

  findBySource(sourceUrl: string): Promise<Media | null> {
    return this.repository.findOne({ sourceUrl });
  }

  /** El tipo se detecta por el contenido, no por el nombre. Las imágenes se reducen y pasan a WebP. */
  async store(data: Buffer, originalName: string, sourceUrl: string | null = null): Promise<Media> {
    const type = await fileTypeFromBuffer(data);
    if (!type || ![...IMAGES, ...FILES].includes(type.mime)) {
      throw new BadRequestException('Formato no permitido. Usá JPG, PNG, WebP, GIF, PDF, Word o Excel');
    }
    let body = data;
    let { ext, mime } = type as { ext: string; mime: string };
    if (IMAGES.includes(mime) && mime !== 'image/gif') {
      body = await sharp(data, { limitInputPixels: 60_000_000 }).rotate().resize({ width: MediaService.MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
      ext = 'webp';
      mime = 'image/webp';
    }
    const name = slugify(path.parse(originalName).name).slice(0, 60);
    const url = await this.storage.save(`${new Date().getFullYear()}/${randomUUID().slice(0, 8)}-${name}.${ext}`, body);
    return this.repository.save(this.repository.create({ filename: `${name}.${ext}`, url, mimeType: mime, size: body.length, sourceUrl }));
  }

  async remove(id: string): Promise<void> {
    const media = await this.repository.getById(id);
    await this.repository.remove(media);
    await this.storage.remove(media.url);
  }
}

@Protected(Role.Admin, Role.Editor)
@Controller('admin/media')
class MediaController {
  constructor(private readonly media: MediaService) {}

  @Get()
  list(@Query('page') page?: string, @Query('q') q?: string) {
    return this.media.list({ page: Number(page), pageSize: 24, q: typeof q === 'string' ? q : undefined });
  }

  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MediaService.MAX_BYTES, files: 1 } }))
  upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Elegí un archivo');
    return this.media.store(file.buffer, Buffer.from(file.originalname, 'latin1').toString('utf8'));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.media.remove(id);
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Media])],
  providers: [MediaService, { provide: StorageProvider, useClass: LocalStorageProvider }],
  controllers: [MediaController],
  exports: [MediaService],
})
export class MediaModule {}
