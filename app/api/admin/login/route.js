import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { dbQuery } from "@/lib/db";
import { createSessionToken, createCsrfToken, SESSION_COOKIE, CSRF_COOKIE, sessionCookieOptions, csrfCookieOptions } from "@/lib/auth";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!email || !password) {
    return Response.json({ error: "Email and password are required." }, { status: 400 });
  }

  try {
    const rows = await dbQuery(
      "SELECT id, name, email, password_hash FROM admin_users WHERE email = ? LIMIT 1",
      [email]
    );
    const user = rows[0];

    const valid = user ? await bcrypt.compare(password, user.password_hash) : false;
    if (!valid) {
      return Response.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = createSessionToken(user);
    const csrfToken = createCsrfToken();
    const store = await cookies();
    store.set(SESSION_COOKIE, token, sessionCookieOptions());
    store.set(CSRF_COOKIE, csrfToken, csrfCookieOptions());

    return Response.json({
      ok: true,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("[admin/login] Failed:", error);
    return Response.json(
      { error: "Login failed. Make sure the MySQL database is running." },
      { status: 500 }
    );
  }
}
