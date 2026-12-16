import { redirect } from "next/navigation";
import AdminLogin from "@/components/admin/AdminLogin";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin sign in · Hridoy AI",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession().catch(() => null);
  if (session) redirect("/admin");

  return <AdminLogin />;
}
