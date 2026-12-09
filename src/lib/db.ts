import "server-only";
import { connection } from "next/server";
import { Pool, type QueryResultRow } from "pg";
import { attachDatabasePool } from "@vercel/functions";
import { SCHEMA_SQL, SEED_SQL } from "./schema";

/**
 * Postgres access. The Neon integration on Vercel was connected with the
 * prefix RAIOSH_DB_, so its pooled connection string is RAIOSH_DB_DATABASE_URL.
 * DATABASE_URL works too (local development).
 */
export function databaseUrl() {
  return (
    process.env.RAIOSH_DB_DATABASE_URL ||
    process.env.RAIOSH_DB_POSTGRES_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    ""
  );
}

export class DatabaseNotConfigured extends Error {
  constructor() {
    super("Database is not connected (RAIOSH_DB_DATABASE_URL is not set).");
  }
}

let pool: Pool | null = null;
let ready: Promise<void> | null = null;

function getPool() {
  if (!pool) {
    const url = databaseUrl();
    if (!url) throw new DatabaseNotConfigured();
    pool = new Pool({ connectionString: url, max: 5 });
    attachDatabasePool(pool);
  }
  return pool;
}

/** Creates tables on first use (idempotent), so no one has to run migrations by hand. */
function ensureSchema() {
  if (!ready) {
    ready = (async () => {
      const p = getPool();
      await p.query(SCHEMA_SQL);
      await p.query(SEED_SQL);
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

export async function sql<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []) {
  // Database reads are per request: never run them during prerendering.
  await connection();
  await ensureSchema();
  const res = await getPool().query<T>(text, params);
  return res.rows;
}

/** Run several statements in one transaction. */
export async function tx<T>(fn: (q: <R extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<R[]>) => Promise<T>) {
  await connection();
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query("begin");
    const out = await fn(async (text, params = []) => (await client.query(text, params)).rows);
    await client.query("commit");
    return out;
  } catch (e) {
    await client.query("rollback").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
