import { Role } from '@asunt/contracts';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import argon2 from 'argon2';
import { Repository } from 'typeorm';
import { ChangeNotifier } from '../../core/change-notifier.js';
import { CrudService, type Input } from '../../core/crud.service.js';
import { User } from './user.entity.js';

@Injectable()
export class UsersService extends CrudService<User> {
  static readonly MIN_PASSWORD = 12;

  constructor(
    @InjectRepository(User) private readonly orm: Repository<User>,
    notifier: ChangeNotifier,
  ) {
    super('users', orm, { searchable: ['name', 'email'], order: { name: 'ASC' } }, notifier);
  }

  findForLogin(email: string): Promise<User | null> {
    return this.orm.createQueryBuilder('u').addSelect('u.passwordHash').where('u.email = :email', { email: email.trim().toLowerCase() }).getOne();
  }

  override async create(input: Input, actorId?: string): Promise<User> {
    return this.hideHash(await super.create(input, actorId));
  }

  override async update(id: string, input: Input, actorId?: string): Promise<User> {
    return this.hideHash(await super.update(id, input, actorId));
  }

  protected override async prepare(user: User, input: Input, actorId?: string): Promise<void> {
    user.email = user.email.toLowerCase();
    if (user.id && user.id === actorId && (user.role !== Role.Admin || user.active === false)) {
      throw new BadRequestException('No podés quitarte el acceso a vos mismo');
    }
    const password = input.password;
    if (typeof password === 'string' && password !== '') {
      if (password.length < UsersService.MIN_PASSWORD) {
        throw new BadRequestException(`La contraseña necesita al menos ${UsersService.MIN_PASSWORD} caracteres`);
      }
      user.passwordHash = await argon2.hash(password);
      user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    } else if (!user.id) {
      throw new BadRequestException('Contraseña es obligatorio');
    }
  }

  protected override async beforeRemove(user: User, actorId?: string): Promise<void> {
    if (user.id === actorId) throw new BadRequestException('No podés eliminar tu propio usuario');
  }

  private hideHash(user: User): User {
    delete (user as Partial<User>).passwordHash;
    return user;
  }
}
