import { dbQuery } from "@/lib/db";
import { getAdminSession, requireCsrf } from "@/lib/auth";
import {
  getResource,
  normalizeCreate,
} from "@/lib/admin-resources";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const session = await getAdminSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { resource: name } = await params;
  const resource = getResource(name);
  if (!resource) return Response.json({ error: "Unknown resource." }, { status: 404 });

  try {
    const rows = await dbQuery(
      `SELECT * FROM ${resource.table} ORDER BY ${resource.orderBy}`
    );
    return Response.json({ items: rows });
  } catch (error) {
    console.error(`[admin/${name}] Failed to load:`, error);
    return Response.json({ error: "Could not load records." }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const session = await getAdminSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!requireCsrf(request)) {
    return Response.json({ error: "CSRF token mismatch." }, { status: 403 });
  }

  const { resource: name } = await params;
  const resource = getResource(name);
  if (!resource) return Response.json({ error: "Unknown resource." }, { status: 404 });
  if (!resource.allowCreate) {
    return Response.json({ error: "This resource is read-only." }, { status: 405 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  try {
    const data = normalizeCreate(resource, body);
    const columns = Object.keys(data);
    const placeholders = columns.map(() => "?").join(", ");
    const result = await dbQuery(
      `INSERT INTO ${resource.table} (${columns.join(", ")}) VALUES (${placeholders})`,
      columns.map((column) => data[column])
    );
    return Response.json({ ok: true, id: result.insertId });
  } catch (error) {
    if (error.message.includes("required")) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    console.error(`[admin/${name}] Failed to create:`, error);
    return Response.json({ error: "Could not create the record." }, { status: 500 });
  }
}
