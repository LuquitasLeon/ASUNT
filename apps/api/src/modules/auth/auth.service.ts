import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import argon2 from 'argon2';
import { UsersService } from '../users/users.service.js';
import type { SessionUser } from './auth.decorators.js';

@Injectable()
export class AuthService {
  static readonly COOKIE = 'asunt_session';
  static readonly TTL_SECONDS = 8 * 60 * 60;
  /** Se verifica cuando el correo no existe, para que la respuesta tarde lo mismo. */
  private readonly decoy = argon2.hash('sin-usuario');

  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: unknown, password: unknown): Promise<{ user: SessionUser; token: string }> {
    const user = typeof email === 'string' ? await this.users.findForLogin(email) : null;
    const valid = await argon2.verify(user?.passwordHash ?? (await this.decoy), typeof password === 'string' ? password : '');
    if (!user || !valid || !user.active) throw new UnauthorizedException('Correo o contraseña incorrectos');
    const token = await this.jwt.signAsync({ sub: user.id, v: user.tokenVersion }, { expiresIn: AuthService.TTL_SECONDS });
    return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
  }

  async userFromToken(token: unknown): Promise<SessionUser | null> {
    if (typeof token !== 'string' || !token) return null;
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; v: number }>(token);
      const user = await this.users.get(payload.sub);
      if (!user.active || user.tokenVersion !== payload.v) return null;
      return { id: user.id, email: user.email, name: user.name, role: user.role };
    } catch {
      return null;
    }
  }
}
