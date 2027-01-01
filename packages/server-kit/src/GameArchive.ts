import { DurableObject } from 'cloudflare:workers';

/**
 * Finished games of one product, in that product's own SQLite-backed Durable Object.
 *
 * Cloudflare's free plan allows ten D1 databases per account, fewer than there are products. A product
 * without a D1 database keeps its archive here; the SQL and the isolation stay the same.
 */
export abstract class GameArchiveBase<E = unknown> extends DurableObject<E> {
  /** The product's D1 migrations, oldest first. */
  protected abstract readonly migrations: readonly string[];

  async run(sql: string, values: readonly (string | number | null)[]): Promise<number> {
    this.migrate();
    return this.ctx.storage.sql.exec(sql, ...values).rowsWritten;
  }

  private migrate(): void {
    this.ctx.storage.transactionSync(() => {
      const { sql } = this.ctx.storage;
      sql.exec('CREATE TABLE IF NOT EXISTS archive_migrations (id INTEGER PRIMARY KEY)');
      const done = sql.exec<{ n: number }>('SELECT COUNT(*) AS n FROM archive_migrations').one().n;
      this.migrations.slice(done).forEach((migration, index) => {
        sql.exec(migration);
        sql.exec('INSERT INTO archive_migrations (id) VALUES (?)', done + index);
      });
    });
  }
}

interface ArchiveNamespace {
  idFromName(name: string): DurableObjectId;
  get(id: DurableObjectId): { run(sql: string, values: readonly (string | number | null)[]): Promise<number> };
}

/** The part of D1 that the game rooms use to record a finished game, backed by the archive object. */
export function archiveDatabase(namespace: ArchiveNamespace): D1Database {
  return {
    prepare: (sql: string) => ({
      bind: (...values: (string | number | null)[]) => ({
        run: async () => ({ success: true, meta: { changes: await namespace.get(namespace.idFromName('games')).run(sql, values) } }),
      }),
    }),
  } as unknown as D1Database;
}
