import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { databaseOptions } from '../database/options.js';
import { DevDatabase } from './dev-database.js';

/** Tareas de consola: node dist/cli/run.js <setup|dev|migrate|seed|import|make-migration nombre> */
class Cli {
  private database: DevDatabase | null = null;

  async run(command: string | undefined, argument?: string): Promise<void> {
    if (command === 'setup') this.createEnv();
    if (existsSync('.env')) process.loadEnvFile('.env');
    const isLocal = process.env.DEV_DATABASE === 'true';
    if (isLocal && command !== undefined) {
      const database = DevDatabase.fromUrl(process.env.DATABASE_URL!);
      if (await database.start()) this.database = database;
    }
    try {
      switch (command) {
        case 'setup':
          await this.migrate();
          await this.seed();
          await this.importWordPress();
          console.log('\nListo. Usuario y contraseña inicial del panel: apps/api/.env (ADMIN_EMAIL y ADMIN_PASSWORD)');
          break;
        case 'dev':
          await this.migrate();
          await this.serve();
          break;
        case 'migrate':
          await this.migrate();
          break;
        case 'seed':
          await this.seed();
          break;
        case 'import':
          await this.importWordPress();
          break;
        case 'make-migration':
          await this.makeMigration(argument ?? 'Changes');
          break;
        default:
          throw new Error('Comando desconocido. Usá: setup, dev, migrate, seed, import o make-migration');
      }
    } finally {
      await this.database?.stop();
    }
  }

  private createEnv(): void {
    if (existsSync('.env')) return;
    const secret = (bytes: number) => randomBytes(bytes).toString('base64url');
    const template = readFileSync('.env.example', 'utf8');
    const revalidate = secret(32);
    writeFileSync('.env', template
      .replace('__DB_PASSWORD__', secret(18))
      .replace('__JWT_SECRET__', secret(48))
      .replace('__REVALIDATE_SECRET__', revalidate)
      .replace('__ADMIN_PASSWORD__', secret(12)));
    if (!existsSync('../web/.env.local')) {
      writeFileSync('../web/.env.local', `API_URL=http://127.0.0.1:4000\nSITE_URL=http://localhost:3000\nREVALIDATE_SECRET=${revalidate}\n`);
    }
  }

  private async migrate(): Promise<void> {
    const source = await new DataSource(databaseOptions(process.env.DATABASE_URL!)).initialize();
    const applied = await source.runMigrations({ transaction: 'all' });
    await source.destroy();
    console.log(applied.length ? `Migraciones aplicadas: ${applied.length}` : 'Base de datos al día');
  }

  private async withApp<R>(work: (app: Awaited<ReturnType<typeof NestFactory.createApplicationContext>>) => Promise<R>): Promise<R> {
    // Durante la carga no se avisa al sitio por cada elemento.
    const webUrl = process.env.WEB_URL;
    process.env.WEB_URL = '';
    const { AppModule } = await import('../app.module.js');
    const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
    try {
      return await work(app);
    } finally {
      await app.close();
      process.env.WEB_URL = webUrl;
    }
  }

  private async seed(): Promise<void> {
    const { Seeder } = await import('../database/seeds/seeder.js');
    await this.withApp((app) => new Seeder(app).run());
    console.log('Contenido inicial cargado');
  }

  private async importWordPress(): Promise<void> {
    const { WordPressImporter } = await import('./wordpress-importer.js');
    await this.withApp((app) => new WordPressImporter(app).run());
  }

  private async makeMigration(name: string): Promise<void> {
    const source = await new DataSource(databaseOptions(process.env.DATABASE_URL!)).initialize();
    const { upQueries, downQueries } = await source.driver.createSchemaBuilder().log();
    await source.destroy();
    if (!upQueries.length) return console.log('No hay cambios para migrar');
    const className = `${name}${Date.now()}`;
    const lines = (queries: { query: string }[]) => queries.map(({ query }) => `    await runner.query(${JSON.stringify(query)});`).join('\n');
    writeFileSync(`src/database/migrations/${className}.ts`, `import type { MigrationInterface, QueryRunner } from 'typeorm';\n\nexport class ${className} implements MigrationInterface {\n  async up(runner: QueryRunner): Promise<void> {\n${lines(upQueries)}\n  }\n\n  async down(runner: QueryRunner): Promise<void> {\n${lines([...downQueries].reverse())}\n  }\n}\n`);
    console.log(`Creada src/database/migrations/${className}.ts — agregala a index.ts`);
  }

  /** Compila en vivo y reinicia la API ante cada cambio. */
  private serve(): Promise<void> {
    const node = (args: string[]) => spawn(process.execPath, args, { stdio: 'inherit' });
    const children = [
      node(['../../node_modules/typescript/bin/tsc', '-p', 'tsconfig.json', '--watch', '--preserveWatchOutput']),
      node(['--watch', '--watch-preserve-output', '--env-file=.env', 'dist/main.js']),
    ];
    return new Promise((resolve) => {
      const stop = () => { for (const child of children) child.kill(); resolve(); };
      process.once('SIGINT', stop);
      process.once('SIGTERM', stop);
    });
  }
}

await new Cli().run(process.argv[2], process.argv[3]).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
