import { pool } from "./db";

const EXPECTED_MIGRATION = "002_users_sessions";
export const NONCE_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

type Check = { ok: boolean; detail: string };

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("timeout")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function runCheck(fn: () => Promise<Check>): Promise<Check> {
  try {
    return await withTimeout(fn(), 4000);
  } catch (error) {
    const timedOut = error instanceof Error && error.message === "timeout";
    return { ok: false, detail: timedOut ? "timed out" : "check failed" };
  }
}

export async function buildHealth(nonce: string | null) {
  const checks: Record<string, Check> = {};

  checks.database = await runCheck(async () => {
    await pool.query("SELECT 1");
    return { ok: true, detail: "select 1 ok" };
  });

  checks.migrations = await runCheck(async () => {
    const result = await pool.query("SELECT 1 FROM schema_migrations WHERE version = $1", [EXPECTED_MIGRATION]);
    return result.rowCount === 1
      ? { ok: true, detail: `${EXPECTED_MIGRATION} applied` }
      : { ok: false, detail: `${EXPECTED_MIGRATION} not applied` };
  });

  const secret = process.env.SESSION_SECRET;
  checks.secrets =
    secret && secret.length >= 32
      ? { ok: true, detail: "SESSION_SECRET present" }
      : { ok: false, detail: "SESSION_SECRET missing or shorter than 32 characters" };

  if (nonce !== null) {
    checks.nonce = await runCheck(async () => {
      await pool.query(
        "INSERT INTO health_probe (id, nonce) VALUES (1, $1) ON CONFLICT (id) DO UPDATE SET nonce = EXCLUDED.nonce, updated_at = now()",
        [nonce],
      );
      const result = await pool.query("SELECT nonce FROM health_probe WHERE id = 1");
      return result.rows[0]?.nonce === nonce
        ? { ok: true, detail: "nonce round trip ok" }
        : { ok: false, detail: "nonce mismatch" };
    });
  }

  const ok = Object.values(checks).every((check) => check.ok);
  const body: Record<string, unknown> = { app: "nextjs-ssr", status: ok ? "ok" : "fail", checks };
  if (nonce !== null) body.nonce = nonce;
  return { ok, body };
}
