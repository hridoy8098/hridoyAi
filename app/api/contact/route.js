import { dbQuery } from "@/lib/db";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = String(body.name || "").trim().slice(0, 160);
  const email = String(body.email || "").trim().slice(0, 190);
  const subject = String(body.subject || "Portfolio inquiry").trim().slice(0, 190);
  const message = String(body.message || "").trim().slice(0, 8000);

  if (!name || !email || !message) {
    return Response.json(
      { error: "Name, email and message are required." },
      { status: 400 }
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  try {
    await dbQuery(
      "INSERT INTO messages (name, email, subject, message, is_read) VALUES (?, ?, ?, ?, 0)",
      [name, email, subject || "Portfolio inquiry", message]
    );
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[contact] Failed to save message:", error);
    return Response.json(
      { error: "Could not save your message. Please try again in a moment." },
      { status: 500 }
    );
  }
}
