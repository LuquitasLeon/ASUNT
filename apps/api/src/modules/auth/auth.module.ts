import { Role } from '@asunt/contracts';
import { Body, Controller, Get, Global, HttpCode, Module, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';
import { UsersModule } from '../users/users.module.js';
import { CurrentUser, Protected, type SessionUser } from './auth.decorators.js';
import { AuthService } from './auth.service.js';
import { assertCsrf } from './session.guard.js';

@ApiTags('auth')
@Controller('auth')
class AuthController {
  private readonly cookie: CookieOptions;

  constructor(
    private readonly auth: AuthService,
    config: ConfigService,
  ) {
    this.cookie = { httpOnly: true, sameSite: 'strict', path: '/', secure: config.get('COOKIE_SECURE') === 'true' };
  }

  @Post('login')
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 8, ttl: 60_000 } })
  async login(@Body() body: { email?: unknown; password?: unknown } | undefined, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    assertCsrf(request);
    const { user, token } = await this.auth.login(body?.email, body?.password);
    response.cookie(AuthService.COOKIE, token, { ...this.cookie, maxAge: AuthService.TTL_SECONDS * 1000 });
    return user;
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    assertCsrf(request);
    response.clearCookie(AuthService.COOKIE, this.cookie);
  }

  @Get('me')
  @Protected(Role.Admin, Role.Editor)
  me(@CurrentUser() user: SessionUser) {
    return user;
  }
}

@Global()
@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.getOrThrow<string>('JWT_SECRET') }),
    }),
  ],
  providers: [AuthService],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}
