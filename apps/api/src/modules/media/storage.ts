import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import fs from 'node:fs/promises';
import path from 'node:path';

/** Dónde se guardan los archivos. Para pasar a S3 alcanza con otra implementación. */
export abstract class StorageProvider {
  abstract save(key: string, data: Buffer): Promise<string>;
  abstract remove(url: string): Promise<void>;
}

@Injectable()
export class LocalStorageProvider extends StorageProvider {
  static readonly PUBLIC_PREFIX = '/media/';
  readonly root: string;

  constructor(config: ConfigService) {
    super();
    this.root = path.resolve(config.get('STORAGE_DIR', './storage'));
  }

  async save(key: string, data: Buffer): Promise<string> {
    const file = this.resolve(key);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, data);
    return LocalStorageProvider.PUBLIC_PREFIX + key;
  }

  async remove(url: string): Promise<void> {
    if (!url.startsWith(LocalStorageProvider.PUBLIC_PREFIX)) return;
    await fs.rm(this.resolve(url.slice(LocalStorageProvider.PUBLIC_PREFIX.length)), { force: true });
  }

  private resolve(key: string): string {
    const file = path.resolve(this.root, key);
    if (!file.startsWith(this.root + path.sep)) throw new Error('Ruta de archivo inválida');
    return file;
  }
}
