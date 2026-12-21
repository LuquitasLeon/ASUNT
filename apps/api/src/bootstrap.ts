import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import path from 'node:path';

/** Configuración HTTP compartida entre el servidor y las pruebas. */
export function configureApp(app: INestApplication): void {
  const express = app as NestExpressApplication;
  const config = app.get(ConfigService);
  // La API vive detrás de Next.js, que informa la IP real del visitante.
  express.set('trust proxy', 1);
  express.disable('x-powered-by');
  express.setGlobalPrefix('api');
  express.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }));
  express.use(cookieParser());
  express.useBodyParser('json', { limit: '2mb' });
  express.useStaticAssets(path.resolve(config.get('STORAGE_DIR', './storage')), { prefix: '/media/', maxAge: '365d', immutable: true, index: false });
}
