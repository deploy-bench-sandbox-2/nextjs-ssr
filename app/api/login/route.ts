import { pool } from "@/lib/db";
import {
  createSession,
  isSecureRequest,
  redirectTo,
  SESSION_TTL_SECONDS,
  sessionCookieHeader,
  signedCookieValue,
  verifyPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(form.get("password") ?? "");
  try {
    const found = await pool.query("SELECT id, password_hash FROM users WHERE email = $1", [email]);
    const user = found.rows[0];
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return redirectTo("/login?error=invalid");
    }
    const sessionId = await createSession(user.id);
    const cookie = sessionCookieHeader(signedCookieValue(sessionId), SESSION_TTL_SECONDS, isSecureRequest(request));
    return redirectTo("/dashboard", cookie);
  } catch (error) {
    console.error("login failed", error);
    return redirectTo("/login?error=unavailable");
  }
}
