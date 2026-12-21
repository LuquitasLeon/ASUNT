import { Role } from '@asunt/contracts';
import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../core/base.entity.js';

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @Column({ type: 'varchar', default: Role.Editor })
  role: Role;

  @Column({ default: true })
  active: boolean;

  @Column({ select: false })
  passwordHash: string;

  /** Al aumentar, todas las sesiones abiertas de la persona dejan de valer. */
  @Column({ default: 0 })
  tokenVersion: number;
}
