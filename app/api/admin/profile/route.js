import { dbQuery } from "@/lib/db";
import { getAdminSession, requireCsrf } from "@/lib/auth";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const rows = await dbQuery(
      "SELECT id, name, email, avatar, created_at FROM admin_users WHERE id = ? LIMIT 1",
      [session.sub]
    );
    const user = rows[0];
    if (!user) return Response.json({ error: "User not found" }, { status: 404 });

    return Response.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error("[admin/profile] Failed to load:", error);
    return Response.json({ error: "Could not load profile." }, { status: 500 });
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

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const currentPassword = String(body.currentPassword || "");
  const newPassword = String(body.newPassword || "");
  const confirmPassword = String(body.confirmPassword || "");

  if (!name || !email) {
    return Response.json({ error: "Name and email are required." }, { status: 400 });
  }

  if (newPassword && newPassword.length < 8) {
    return Response.json({ error: "New password must be at least 8 characters." }, { status: 400 });
  }

  if (newPassword && newPassword !== confirmPassword) {
    return Response.json({ error: "New passwords do not match." }, { status: 400 });
  }

  if (newPassword && !currentPassword) {
    return Response.json({ error: "Current password is required to change password." }, { status: 400 });
  }

  try {
    // Check if email is already taken by another user
    const existing = await dbQuery(
      "SELECT id FROM admin_users WHERE email = ? AND id != ? LIMIT 1",
      [email, session.sub]
    );
    if (existing.length > 0) {
      return Response.json({ error: "Email is already in use." }, { status: 409 });
    }

    // Verify current password if changing password
    let passwordHash = null;
    if (newPassword) {
      const rows = await dbQuery(
        "SELECT password_hash FROM admin_users WHERE id = ? LIMIT 1",
        [session.sub]
      );
      const user = rows[0];
      const valid = user ? await bcrypt.compare(currentPassword, user.password_hash) : false;
      if (!valid) {
        return Response.json({ error: "Current password is incorrect." }, { status: 401 });
      }
      passwordHash = await bcrypt.hash(newPassword, 12);
    }

    // Update user
    if (passwordHash) {
      await dbQuery(
        "UPDATE admin_users SET name = ?, email = ?, password_hash = ? WHERE id = ?",
        [name, email, passwordHash, session.sub]
      );
    } else {
      await dbQuery(
        "UPDATE admin_users SET name = ?, email = ? WHERE id = ?",
        [name, email, session.sub]
      );
    }

    // Return updated user (without password hash)
    const rows = await dbQuery(
      "SELECT id, name, email, avatar, created_at FROM admin_users WHERE id = ? LIMIT 1",
      [session.sub]
    );
    const user = rows[0];

    return Response.json({
      ok: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error("[admin/profile] Failed to update:", error);
    return Response.json({ error: "Could not update profile." }, { status: 500 });
  }
}