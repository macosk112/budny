import { Pool, QueryResultRow } from "pg";
import { attachDatabasePool } from "@vercel/functions";

declare global {
  // eslint-disable-next-line no-var
  var __budnyPgPool: Pool | undefined;
}

function getPool(): Pool {
  if (globalThis.__budnyPgPool) {
    return globalThis.__budnyPgPool;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Missing DATABASE_URL environment variable for budny_db");
  }

  const pool = new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 15000,
    connectionTimeoutMillis: 10000,
    ssl: connectionString.includes("localhost")
      ? false
      : { rejectUnauthorized: false },
  });

  attachDatabasePool(pool);
  globalThis.__budnyPgPool = pool;
  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const pool = getPool();
  const res = await pool.query<T>(text, params);
  return res.rows;
}

export function getCurrentPeriodKey(
  resetPeriod: string,
  date: Date = new Date()
): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  switch (resetPeriod) {
    case "DAILY":
      return `${y}-${m}-${d}`;
    case "YEARLY":
      return `${y}`;
    case "CAMPAIGN":
      return "CAMPAIGN";
    case "MONTHLY":
    case "BILLING_CYCLE":
    default:
      return `${y}-${m}`;
  }
}
