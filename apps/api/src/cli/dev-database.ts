import EmbeddedPostgres from 'embedded-postgres';
import { existsSync } from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

/** PostgreSQL local para desarrollo y pruebas. En producción se usa un servidor normal. */
export class DevDatabase {
  private readonly server: EmbeddedPostgres;

  constructor(
    private readonly options: { port: number; user: string; password: string; database: string; dir: string; persistent: boolean },
  ) {
    this.server = new EmbeddedPostgres({
      databaseDir: options.dir,
      port: options.port,
      user: options.user,
      password: options.password,
      persistent: options.persistent,
      initdbFlags: ['--encoding=UTF8', '--locale-provider=builtin', '--builtin-locale=C.UTF-8', '--locale=C'],
      postgresFlags: ['-c', 'listen_addresses=127.0.0.1'],
      onLog: () => undefined,
      onError: (message) => process.env.DEBUG && console.error(message),
    });
  }

  /** Los datos van fuera del proyecto: OneDrive no debe sincronizar una base en uso. */
  static fromUrl(url: string): DevDatabase {
    const { port, username, password, pathname } = new URL(url);
    const home = process.env.LOCALAPPDATA ?? path.join(os.homedir(), '.local', 'share');
    return new DevDatabase({
      port: Number(port), user: username, password: decodeURIComponent(password), database: pathname.slice(1),
      dir: process.env.DEV_DB_DIR || path.join(home, 'asunt-web', 'postgres'), persistent: true,
    });
  }

  /** Devuelve false si ya había una base escuchando en ese puerto. */
  async start(): Promise<boolean> {
    if (await this.isListening()) return false;
    if (!existsSync(path.join(this.options.dir, 'PG_VERSION'))) await this.server.initialise();
    await this.server.start();
    const client = this.server.getPgClient();
    await client.connect();
    const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [this.options.database]);
    await client.end();
    if (!rowCount) await this.server.createDatabase(this.options.database);
    return true;
  }

  stop(): Promise<void> {
    return this.server.stop();
  }

  private isListening(): Promise<boolean> {
    return new Promise((resolve) => {
      const socket = net.connect(this.options.port, '127.0.0.1');
      socket.once('connect', () => { socket.destroy(); resolve(true); });
      socket.once('error', () => resolve(false));
    });
  }
}
