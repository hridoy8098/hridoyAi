import { getAdminSession } from "@/lib/auth";
import { getAdminData } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await getAdminData();
    return Response.json({ ...data, user: { name: session.name, email: session.email } });
  } catch (error) {
    console.error("[admin/data] Failed:", error);
    return Response.json({ error: "Could not load admin data." }, { status: 500 });
  }
}
