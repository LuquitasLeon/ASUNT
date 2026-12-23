import { ChannelType, SlideColor, SlideKind } from '@asunt/contracts';
import { Column, Entity, Unique } from 'typeorm';
import { BaseEntity, PublishableEntity } from '../../core/base.entity.js';

@Entity('plans')
@Unique(['slug'])
export class Plan extends PublishableEntity {
  @Column()
  audience: string;

  @Column({ type: 'text' })
  summary: string;

  @Column()
  href: string;

  @Column({ type: 'jsonb', default: [] })
  features: { name: string; value: string }[];

  @Column({ type: 'int', default: 0 })
  order: number;
}

/** Diapositiva de la portada del inicio. */
@Entity('slides')
@Unique(['slug'])
export class Slide extends PublishableEntity {
  @Column({ type: 'varchar', default: SlideKind.Photo })
  kind: SlideKind;

  @Column({ type: 'varchar', default: SlideColor.Azul })
  color: SlideColor;

  @Column({ type: 'text', nullable: true })
  text: string | null;

  @Column()
  ctaLabel: string;

  @Column()
  ctaHref: string;

  @Column({ type: 'varchar', nullable: true })
  imageUrl: string | null;

  @Column({ type: 'varchar', nullable: true })
  imageAlt: string | null;

  @Column({ type: 'jsonb', default: [] })
  highlights: string[];

  @Column({ type: 'int', default: 0 })
  order: number;
}

@Entity('authorities')
export class Authority extends BaseEntity {
  @Column()
  name: string;

  @Column()
  position: string;

  @Column({ type: 'int', default: 0 })
  order: number;
}

@Entity('documents')
export class Document extends BaseEntity {
  @Column()
  title: string;

  @Column()
  category: string;

  @Column()
  url: string;

  @Column({ type: 'int', default: 0 })
  order: number;
}

@Entity('channels')
export class Channel extends BaseEntity {
  @Column()
  label: string;

  @Column()
  group: string;

  @Column({ type: 'varchar' })
  type: ChannelType;

  @Column()
  value: string;

  @Column({ type: 'varchar', nullable: true })
  note: string | null;

  @Column({ type: 'int', default: 0 })
  order: number;
}

@Entity('settings')
export class Setting extends BaseEntity {
  @Column({ unique: true })
  key: string;

  @Column()
  label: string;

  @Column({ type: 'text', nullable: true })
  value: string | null;
}

@Entity('redirects')
export class Redirect extends BaseEntity {
  @Column({ unique: true })
  from: string;

  @Column()
  to: string;
}
