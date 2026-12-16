import { redirect } from "next/navigation";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { getAdminSession } from "@/lib/auth";
import { getAdminData } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const session = await getAdminSession().catch(() => null);
  if (!session) redirect("/admin/login");

  let initialData = null;
  let dbError = "";

  try {
    initialData = await getAdminData();
  } catch (error) {
    console.error("[admin/services] Could not load data:", error);
    dbError = "MySQL is not reachable. Start MySQL in XAMPP, then retry.";
    initialData = {
      projects: [],
      services: [],
      skills: [],
      messages: [],
      settings: {},
    };
  }

  return (
    <AdminDashboard
      initialData={initialData}
      user={{ name: session.name, email: session.email }}
      dbError={dbError}
      defaultTab="services"
    />
  );
}