import { dbQuery } from "@/lib/db";
import { updateSessionHeartbeat, endSession } from "@/lib/analytics/db";

export const dynamic = "force-dynamic";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { session_token, page_view_id, page_url, scroll_depth, is_final } = body;

  if (!session_token) {
    return Response.json({ error: "Missing session_token." }, { status: 400 });
  }

  try {
    const session = await dbQuery(
      `SELECT id FROM analytics_sessions WHERE session_token = ? LIMIT 1`,
      [session_token]
    );

    if (!session.length) {
      return Response.json({ error: "Session not found." }, { status: 404 });
    }

    await updateSessionHeartbeat(session_token, {
      page_view_id,
      page_url,
      scroll_depth
    });

    if (is_final) {
      await endSession(session_token, { exit_page: page_url });
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("[analytics/heartbeat] Error:", error);
    return Response.json(
      { error: "Heartbeat failed." },
      { status: 500 }
    );
  }
}