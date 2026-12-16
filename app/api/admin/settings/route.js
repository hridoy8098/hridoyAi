import { dbQuery } from "@/lib/db";
import { getAdminSession, requireCsrf } from "@/lib/auth";
import { normalizeSettings } from "@/lib/admin-resources";
import { getAdminSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    return Response.json({ settings: await getAdminSettings() });
  } catch (error) {
    console.error("[admin/settings] Failed to load:", error);
    return Response.json({ error: "Could not load settings." }, { status: 500 });
  }
}

export async function PUT(request) {
  const session = await getAdminSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!requireCsrf(request)) {
    return Response.json({ error: "CSRF token mismatch." }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const entries = normalizeSettings(body);
  if (!Object.keys(entries).length) {
    return Response.json({ error: "Nothing to update." }, { status: 400 });
  }

  try {
    for (const [key, value] of Object.entries(entries)) {
      await dbQuery(
        `INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, value]
      );
    }
    return Response.json({ ok: true, settings: await getAdminSettings() });
  } catch (error) {
    console.error("[admin/settings] Failed to save:", error);
    return Response.json({ error: "Could not save settings." }, { status: 500 });
  }
}
