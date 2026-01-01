import { cookies } from "next/headers";
import {
  destroySession,
  isSecureRequest,
  readSessionId,
  redirectTo,
  SESSION_COOKIE,
  sessionCookieHeader,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const store = await cookies();
    const sessionId = readSessionId(store.get(SESSION_COOKIE)?.value);
    if (sessionId) await destroySession(sessionId);
  } catch (error) {
    console.error("logout failed", error);
  }
  return redirectTo("/", sessionCookieHeader("", 0, isSecureRequest(request)));
}
