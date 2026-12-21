import type { Role } from '@asunt/contracts';
import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthedRequest } from './auth.decorators.js';
import { AuthService } from './auth.service.js';

export const CSRF_HEADER = 'x-asunt-csrf';

/**
 * Los navegadores no dejan que otro sitio agregue una cabecera propia sin permiso CORS,
 * que esta API nunca otorga: exigirla en cada escritura bloquea ataques CSRF.
 */
export function assertCsrf(request: AuthedRequest): void {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method) && request.headers[CSRF_HEADER] !== '1') {
    throw new ForbiddenException('Solicitud rechazada por seguridad');
  }
}

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly auth: AuthService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthedRequest>();
    assertCsrf(request);
    const user = await this.auth.userFromToken(request.cookies?.[AuthService.COOKIE]);
    if (!user) throw new UnauthorizedException('Iniciá sesión para continuar');
    const roles = this.reflector.getAllAndOverride<Role[]>('roles', [context.getHandler(), context.getClass()]) ?? [];
    if (roles.length && !roles.includes(user.role)) throw new ForbiddenException('No tenés permiso para esta acción');
    request.user = user;
    return true;
  }
}
