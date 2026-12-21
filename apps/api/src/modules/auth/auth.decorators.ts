import type { Role } from '@asunt/contracts';
import { applyDecorators, createParamDecorator, type ExecutionContext, SetMetadata, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { SessionGuard } from './session.guard.js';

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}
export type AuthedRequest = Request & { user?: SessionUser };

export const ROLES_KEY = 'roles';

/** Exige sesión iniciada, uno de los roles y protección CSRF. */
export const Protected = (...roles: Role[]) => applyDecorators(SetMetadata(ROLES_KEY, roles), UseGuards(SessionGuard));

export const CurrentUser = createParamDecorator((_: unknown, context: ExecutionContext) => context.switchToHttp().getRequest<AuthedRequest>().user);
