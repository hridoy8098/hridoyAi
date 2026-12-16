import { dbQuery } from "@/lib/db";
import { getAdminSession, requireCsrf } from "@/lib/auth";
import {
  getRecordId,
  getResource,
  normalizeUpdate,
} from "@/lib/admin-resources";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  const session = await getAdminSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!requireCsrf(request)) {
    return Response.json({ error: "CSRF token mismatch." }, { status: 403 });
  }

  const { resource: name, id: rawId } = await params;
  const resource = getResource(name);
  const id = getRecordId(rawId);
  if (!resource || !id) {
    return Response.json({ error: "Record not found." }, { status: 404 });
  }
  if (!resource.allowUpdate) {
    return Response.json({ error: "This resource is read-only." }, { status: 405 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  try {
    const data = normalizeUpdate(resource, body);
    const columns = Object.keys(data);
    if (!columns.length) {
      return Response.json({ error: "Nothing to update." }, { status: 400 });
    }

    await dbQuery(
      `UPDATE ${resource.table} SET ${columns.map((column) => `${column} = ?`).join(", ")} WHERE id = ?`,
      [...columns.map((column) => data[column]), id]
    );
    return Response.json({ ok: true });
  } catch (error) {
    if (error.message.includes("required")) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    console.error(`[admin/${name}] Failed to update #${id}:`, error);
    return Response.json({ error: "Could not update the record." }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const session = await getAdminSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!requireCsrf(request)) {
    return Response.json({ error: "CSRF token mismatch." }, { status: 403 });
  }

  const { resource: name, id: rawId } = await params;
  const resource = getResource(name);
  const id = getRecordId(rawId);
  if (!resource || !id) {
    return Response.json({ error: "Record not found." }, { status: 404 });
  }
  if (!resource.allowDelete) {
    return Response.json({ error: "This resource is read-only." }, { status: 405 });
  }

  try {
    const result = await dbQuery(`DELETE FROM ${resource.table} WHERE id = ?`, [id]);
    if (!result.affectedRows) {
      return Response.json({ error: "Record not found." }, { status: 404 });
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error(`[admin/${name}] Failed to delete #${id}:`, error);
    return Response.json({ error: "Could not delete the record." }, { status: 500 });
  }
}
