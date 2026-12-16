import { getAdminSession } from "@/lib/auth";
import { getSessionDetails, getVisitorDetails } from "@/lib/analytics/db";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const adminSession = await getAdminSession();
  if (!adminSession) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sessionId = (await params).id;

  if (!sessionId || isNaN(sessionId)) {
    return Response.json({ error: "Invalid session ID." }, { status: 400 });
  }

  try {
    const data = await getSessionDetails(parseInt(sessionId));
    if (!data) {
      return Response.json({ error: "Session not found." }, { status: 404 });
    }

    return Response.json({ ok: true, data });
  } catch (error) {
    console.error("[analytics/sessions/[id]] Error:", error);
    return Response.json(
      { error: "Could not load session details." },
      { status: 500 }
    );
  }
}