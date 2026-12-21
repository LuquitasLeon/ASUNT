import { PublishStatus } from '@asunt/contracts';
import { Column, CreateDateColumn, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export abstract class BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

/** Contenido que pasa por borrador antes de verse en el sitio. */
export abstract class PublishableEntity extends BaseEntity {
  @Column()
  title: string;

  @Column()
  slug: string;

  @Column({ type: 'varchar', default: PublishStatus.Draft })
  status: PublishStatus;

  @Column({ type: 'varchar', length: 300, nullable: true })
  seoDescription: string | null;
}
