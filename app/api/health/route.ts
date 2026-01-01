import { buildHealth, NONCE_PATTERN } from "@/lib/health";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const nonce = new URL(request.url).searchParams.get("nonce");
  if (nonce !== null && !NONCE_PATTERN.test(nonce)) {
    return Response.json({ error: "invalid nonce" }, { status: 400 });
  }
  const { ok, body } = await buildHealth(nonce);
  return Response.json(body, { status: ok ? 200 : 503 });
}
