import { cookies } from "next/headers";
import { SESSION_COOKIE, CSRF_COOKIE, sessionCookieOptions, csrfCookieOptions } from "@/lib/auth";

export async function POST() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    ...sessionCookieOptions(),
    maxAge: 0,
  });
  store.set(CSRF_COOKIE, "", {
    ...csrfCookieOptions(),
    maxAge: 0,
  });
  return Response.json({ ok: true });
}
