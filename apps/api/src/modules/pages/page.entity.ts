import { type Block, Section, Tone } from '@asunt/contracts';
import { Column, Entity, Index, JoinColumn, ManyToOne, type Relation, Unique } from 'typeorm';
import { PublishableEntity } from '../../core/base.entity.js';

@Entity('pages')
@Unique(['path'])
export class Page extends PublishableEntity {
  /** Dirección completa. La calcula PagesService a partir de la página superior. */
  @Column()
  path: string;

  @Index()
  @Column({ type: 'uuid', nullable: true })
  parentId: string | null;

  @ManyToOne(() => Page, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'parentId' })
  parent?: Relation<Page> | null;

  @Column({ type: 'varchar', default: Section.Home })
  section: Section;

  @Column({ type: 'varchar', default: Tone.Standard })
  tone: Tone;

  @Column({ type: 'text', nullable: true })
  intro: string | null;

  @Column({ type: 'int', default: 0 })
  navOrder: number;

  @Column({ default: true })
  showInNav: boolean;

  @Column({ type: 'jsonb', default: [] })
  blocks: Block[];
}
