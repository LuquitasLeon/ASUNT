import { Column, Entity, Index, Unique } from 'typeorm';
import { PublishableEntity } from '../../core/base.entity.js';

@Entity('news')
@Unique(['slug'])
export class News extends PublishableEntity {
  @Column({ type: 'text', nullable: true })
  excerpt: string | null;

  @Column({ type: 'text', default: '' })
  html: string;

  @Column({ type: 'varchar', nullable: true })
  coverUrl: string | null;

  @Index()
  @Column({ type: 'timestamptz' })
  publishedAt: Date | string;

  /** Id en el WordPress anterior; permite repetir la importación sin duplicar. */
  @Column({ type: 'int', nullable: true, unique: true })
  legacyId: number | null;
}
