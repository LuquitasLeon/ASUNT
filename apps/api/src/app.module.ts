import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { validateEnv } from './config/env.js';
import { CoreModule } from './core/core.module.js';
import { databaseOptions } from './database/options.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { ContactModule } from './modules/contact/contact.module.js';
import { MediaModule } from './modules/media/media.module.js';
import { SiteModule } from './modules/site/site.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => databaseOptions(config.getOrThrow('DATABASE_URL')),
    }),
    ThrottlerModule.forRoot([{ limit: 60, ttl: 60_000 }]),
    CoreModule,
    AuthModule,
    SiteModule,
    MediaModule,
    ContactModule,
  ],
})
export class AppModule {}
