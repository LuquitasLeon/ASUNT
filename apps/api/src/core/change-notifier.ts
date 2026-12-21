import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, Repository } from 'typeorm';

export interface Change {
  resource: string;
  action: 'create' | 'update' | 'delete';
  entityId: string;
  actorId?: string;
}

@Entity('audit_log')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  resource: string;

  @Column()
  action: string;

  @Column()
  entityId: string;

  @Column({ type: 'uuid', nullable: true })
  actorId: string | null;

  @Index()
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}

/** Después de cada cambio: deja registro y le avisa al sitio que renueve sus páginas. */
@Injectable()
export class ChangeNotifier {
  private readonly logger = new Logger(ChangeNotifier.name);

  constructor(
    @InjectRepository(AuditLog) private readonly log: Repository<AuditLog>,
    private readonly config: ConfigService,
  ) {}

  async notify(change: Change): Promise<void> {
    await this.log.insert({ ...change, actorId: change.actorId ?? null });
    await this.refreshSite();
  }

  async refreshSite(): Promise<void> {
    const url = this.config.get<string>('WEB_URL');
    const secret = this.config.get<string>('REVALIDATE_SECRET');
    if (!url || !secret) return;
    try {
      const response = await fetch(new URL('/internal/revalidate', url), {
        method: 'POST',
        headers: { authorization: `Bearer ${secret}` },
        signal: AbortSignal.timeout(3000),
      });
      if (!response.ok) this.logger.warn(`El sitio respondió ${response.status} al renovar páginas`);
    } catch {
      this.logger.warn('No se pudo avisar al sitio; las páginas se renuevan solas en unos minutos');
    }
  }
}
