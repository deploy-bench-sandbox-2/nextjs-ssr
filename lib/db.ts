import pg from "pg";

const globalForPool = globalThis as unknown as { pgPool?: pg.Pool };

export const pool =
  globalForPool.pgPool ??
  new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 3000,
    statement_timeout: 3000,
    max: 5,
  });

pool.on("error", (error) => console.error("idle postgres client error", error));

globalForPool.pgPool = pool;
