import { dbQuery } from "@/lib/db";

function normalizeMessages(rows) {
  return rows.map(({ created_at_ms, ...message }) => ({
    ...message,
    created_at: created_at_ms ? new Date(Number(created_at_ms)).toISOString() : null,
  }));
}

export async function getAdminData() {
  const [projects, services, skills, messageRows, settingRows] = await Promise.all([
    dbQuery(
      `SELECT id, title, category, description, stack, badge, image, href, featured, published, sort_order, updated_at
       FROM projects ORDER BY sort_order ASC, id ASC`
    ),
    dbQuery(
      `SELECT id, title, tag, description, icon, published, sort_order, updated_at
       FROM services ORDER BY sort_order ASC, id ASC`
    ),
    dbQuery(
      `SELECT id, name, group_name, value, published, sort_order, updated_at
       FROM skills ORDER BY sort_order ASC, id ASC`
    ),
    dbQuery(
      `SELECT id, name, email, subject, message, is_read,
              UNIX_TIMESTAMP(created_at) * 1000 AS created_at_ms
       FROM messages ORDER BY created_at DESC, id DESC`
    ),
    dbQuery("SELECT setting_key, setting_value FROM settings"),
  ]);

  return {
    projects,
    services,
    skills,
    messages: normalizeMessages(messageRows),
    settings: Object.fromEntries(
      settingRows.map((row) => [row.setting_key, row.setting_value])
    ),
  };
}
