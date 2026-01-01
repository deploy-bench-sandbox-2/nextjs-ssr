import { pool } from "@/lib/db";
import {
  createSession,
  hashPassword,
  isSecureRequest,
  redirectTo,
  SESSION_TTL_SECONDS,
  sessionCookieHeader,
  signedCookieValue,
} from "@/lib/auth";

export async function POST(request: Request) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!/^[^@\s]+@[^@\s]+$/.test(email) || password.length < 8) {
    return redirectTo("/register?error=invalid");
  }
  try {
    const passwordHash = await hashPassword(password);
    const inserted = await pool.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING RETURNING id",
      [email, passwordHash],
    );
    if (inserted.rowCount === 0) {
      return redirectTo("/register?error=taken");
    }
    const sessionId = await createSession(inserted.rows[0].id);
    const cookie = sessionCookieHeader(signedCookieValue(sessionId), SESSION_TTL_SECONDS, isSecureRequest(request));
    return redirectTo("/dashboard", cookie);
  } catch (error) {
    console.error("registration failed", error);
    return redirectTo("/register?error=unavailable");
  }
}
