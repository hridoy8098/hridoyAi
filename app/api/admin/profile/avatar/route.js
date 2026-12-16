import { dbQuery } from "@/lib/db";
import { getAdminSession, requireCsrf } from "@/lib/auth";
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const session = await getAdminSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!requireCsrf(request)) {
    return Response.json({ error: "CSRF token mismatch." }, { status: 403 });
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Invalid form data." }, { status: 400 });
  }

  const file = formData.get("avatar");
  if (!file || typeof file === "string" || file.size === 0) {
    return Response.json({ error: "No file uploaded." }, { status: 400 });
  }

  // Validate file type
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type)) {
    return Response.json({ error: "Invalid file type. Use JPEG, PNG, WebP, or GIF." }, { status: 400 });
  }

  // Validate file size (max 2MB)
  if (file.size > 2 * 1024 * 1024) {
    return Response.json({ error: "File too large. Maximum 2MB." }, { status: 400 });
  }

  try {
    // Create upload directory
    const uploadDir = join(process.cwd(), "public", "uploads", "avatars");
    await mkdir(uploadDir, { recursive: true });

    // Generate unique filename
    const ext = file.type.split("/")[1] || "png";
    const filename = `admin-${session.sub}-${Date.now()}.${ext}`;
    const filepath = join(uploadDir, filename);

    // Save file
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filepath, buffer);

    // Update database
    const avatarUrl = `/uploads/avatars/${filename}`;
    await dbQuery("UPDATE admin_users SET avatar = ? WHERE id = ?", [avatarUrl, session.sub]);

    return Response.json({ ok: true, avatar: avatarUrl });
  } catch (error) {
    console.error("[admin/profile/avatar] Upload failed:", error);
    return Response.json({ error: "Could not upload avatar." }, { status: 500 });
  }
}

export async function DELETE(request) {
  const session = await getAdminSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!requireCsrf(request)) {
    return Response.json({ error: "CSRF token mismatch." }, { status: 403 });
  }

  try {
    // Get current avatar
    const rows = await dbQuery("SELECT avatar FROM admin_users WHERE id = ? LIMIT 1", [session.sub]);
    const user = rows[0];
    if (user?.avatar) {
      // Delete file from filesystem
      const fs = await import("node:fs/promises");
      const filepath = join(process.cwd(), "public", user.avatar);
      try {
        await fs.unlink(filepath);
      } catch {
        // File might not exist, ignore
      }
    }

    // Clear avatar in database
    await dbQuery("UPDATE admin_users SET avatar = NULL WHERE id = ?", [session.sub]);

    return Response.json({ ok: true });
  } catch (error) {
    console.error("[admin/profile/avatar] Delete failed:", error);
    return Response.json({ error: "Could not delete avatar." }, { status: 500 });
  }
}