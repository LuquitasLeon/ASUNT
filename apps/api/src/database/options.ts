import path from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import { AuditLog } from '../core/change-notifier.js';
import { ContactMessage } from '../modules/contact/contact.module.js';
import { Authority, Channel, Document, Plan, Redirect, Setting, Slide } from '../modules/directory/directory.entities.js';
import { Media } from '../modules/media/media.module.js';
import { News } from '../modules/news/news.entity.js';
import { Page } from '../modules/pages/page.entity.js';
import { Place, Practitioner } from '../modules/places/places.entities.js';
import { User } from '../modules/users/user.entity.js';
import { MIGRATIONS } from './migrations/index.js';

export const databaseOptions = (url: string): DataSourceOptions => ({
  type: 'postgres',
  url,
  entities: [AuditLog, ContactMessage, Authority, Channel, Document, Plan, Redirect, Setting, Slide, Media, News, Page, Place, Practitioner, User],
  migrations: MIGRATIONS,
  synchronize: false,
  installExtensions: false,
  uuidExtension: 'pgcrypto',
});

export const MIGRATIONS_DIR = path.resolve('src/database/migrations');
