import { PlaceKind, type WeeklyHours } from '@asunt/contracts';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, type Relation, Unique } from 'typeorm';
import { BaseEntity, PublishableEntity } from '../../core/base.entity.js';

@Entity('places')
@Unique(['slug'])
export class Place extends PublishableEntity {
  @Column({ type: 'varchar' })
  kind: PlaceKind;

  @Column()
  address: string;

  @Column({ type: 'text', nullable: true })
  summary: string | null;

  @Column({ type: 'varchar', nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', nullable: true })
  whatsapp: string | null;

  @Column({ type: 'varchar', nullable: true })
  mapUrl: string | null;

  @Column({ type: 'jsonb', default: {} })
  hours: WeeklyHours;

  @Column({ default: false })
  scheduleVerified: boolean;

  @Column({ type: 'jsonb', default: [] })
  scheduleSources: { label: string; url: string }[];

  @Column({ type: 'int', default: 0 })
  order: number;

  @OneToMany(() => Practitioner, (practitioner) => practitioner.place)
  practitioners: Relation<Practitioner[]>;
}

@Entity('practitioners')
export class Practitioner extends BaseEntity {
  @Column()
  name: string;

  @Column()
  specialty: string;

  @Column({ type: 'jsonb', default: {} })
  hours: WeeklyHours;

  @Column({ type: 'uuid' })
  placeId: string;

  @ManyToOne(() => Place, (place) => place.practitioners, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'placeId' })
  place?: Relation<Place>;
}
