import { getAdminSession } from "@/lib/auth";
import { getVisitorDetails } from "@/lib/analytics/db";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const adminSession = await getAdminSession();
  if (!adminSession) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const visitorId = (await params).id;

  if (!visitorId || isNaN(visitorId)) {
    return Response.json({ error: "Invalid visitor ID." }, { status: 400 });
  }

  try {
    const data = await getVisitorDetails(parseInt(visitorId));
    if (!data) {
      return Response.json({ error: "Visitor not found." }, { status: 404 });
    }

    return Response.json({ ok: true, data });
  } catch (error) {
    console.error("[analytics/visitor/[id]] Error:", error);
    return Response.json(
      { error: "Could not load visitor details." },
      { status: 500 }
    );
  }
}