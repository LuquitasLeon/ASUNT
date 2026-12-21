import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { TestProject } from 'vitest/node';
import { DevDatabase } from '../../src/cli/dev-database.js';

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
    storageDir: string;
  }
}

/** PostgreSQL real y descartable, separado de la base de desarrollo. */
export default async function setup(project: TestProject) {
  const root = mkdtempSync(path.join(os.tmpdir(), 'asunt-test-'));
  const port = 20_000 + Math.floor(Math.random() * 20_000);
  const database = new DevDatabase({ port, user: 'test', password: 'test', database: 'test', dir: path.join(root, 'pg'), persistent: true });
  await database.start();
  project.provide('databaseUrl', `postgres://test:test@127.0.0.1:${port}/test`);
  project.provide('storageDir', path.join(root, 'storage'));
  return async () => {
    await database.stop();
    rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
}
