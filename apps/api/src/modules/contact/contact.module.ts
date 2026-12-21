import { type FieldDef, FieldValidator, type Paginated, Role } from '@asunt/contracts';
import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Injectable, Logger, Module, Param, ParseUUIDPipe, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Column, Entity, Repository } from 'typeorm';
import { BaseEntity } from '../../core/base.entity.js';
import { BaseRepository, type ListQuery } from '../../core/base.repository.js';
import type { Input } from '../../core/crud.service.js';
import { Protected } from '../auth/auth.decorators.js';
import { MailProvider, SmtpMailProvider } from './mail.js';

@Entity('contact_messages')
export class ContactMessage extends BaseEntity {
  @Column()
  name: string;

  @Column()
  email: string;

  @Column({ type: 'varchar', nullable: true })
  phone: string | null;

  @Column()
  subject: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ default: false })
  read: boolean;
}

const FIELDS: FieldDef[] = [
  { name: 'name', label: 'Nombre', type: 'text', required: true, max: 120 },
  { name: 'email', label: 'Correo', type: 'email', required: true, max: 200 },
  { name: 'phone', label: 'Teléfono', type: 'text', max: 40 },
  { name: 'subject', label: 'Motivo', type: 'text', required: true, max: 150 },
  { name: 'message', label: 'Mensaje', type: 'textarea', required: true, max: 3000 },
];

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);
  private readonly repository: BaseRepository<ContactMessage>;

  constructor(
    @InjectRepository(ContactMessage) orm: Repository<ContactMessage>,
    private readonly mail: MailProvider,
    private readonly config: ConfigService,
  ) {
    this.repository = new BaseRepository(orm, { searchable: ['name', 'email', 'subject'], order: { createdAt: 'DESC' } });
  }

  async receive(input: Input): Promise<void> {
    // Campo trampa: las personas no lo ven, los robots lo completan.
    if (input.website) return;
    const data = Object.fromEntries(
      FIELDS.map(({ name, type }) => {
        const value = typeof input[name] === 'string' ? input[name].trim() : '';
        return [name, (type === 'textarea' ? value : value.replace(/[\r\n]+/g, ' ')) || null];
      }),
    );
    const errors = FieldValidator.validate(FIELDS, data);
    if (errors.length) throw new BadRequestException(errors);
    const message = await this.repository.save(this.repository.create(data));
    const to = this.config.get<string>('CONTACT_TO');
    if (!to) return;
    try {
      await this.mail.send({
        to,
        replyTo: message.email,
        subject: `[Web] ${message.subject}`,
        text: `${message.name} <${message.email}>\nTeléfono: ${message.phone ?? '-'}\n\n${message.message}`,
      });
    } catch {
      this.logger.error(`No se pudo enviar el correo del mensaje ${message.id}; está guardado en el panel`);
    }
  }

  list(query: ListQuery): Promise<Paginated<ContactMessage>> {
    return this.repository.paginate(query);
  }

  async markRead(id: string, read: boolean): Promise<ContactMessage> {
    const message = await this.repository.getById(id);
    message.read = read;
    return this.repository.save(message);
  }

  async remove(id: string): Promise<void> {
    await this.repository.remove(await this.repository.getById(id));
  }
}

@Controller('site/contact')
class ContactController {
  constructor(private readonly contact: ContactService) {}

  @Post()
  @HttpCode(204)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 10 * 60_000 } })
  async send(@Body() body: object) {
    await this.contact.receive((body ?? {}) as Input);
  }
}

@Protected(Role.Admin, Role.Editor)
@Controller('admin/messages')
class MessagesController {
  constructor(private readonly contact: ContactService) {}

  @Get()
  list(@Query('page') page?: string, @Query('q') q?: string) {
    return this.contact.list({ page: Number(page), pageSize: 20, q: typeof q === 'string' ? q : undefined });
  }

  @Put(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() body: { read?: unknown }) {
    return this.contact.markRead(id, body?.read === true);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.contact.remove(id);
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([ContactMessage])],
  providers: [ContactService, { provide: MailProvider, useClass: SmtpMailProvider }],
  controllers: [ContactController, MessagesController],
})
export class ContactModule {}
