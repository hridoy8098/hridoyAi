import { redirect } from "next/navigation";

export default function AnalyticsRootPage() {
  redirect("/admin/analytics/overview");
}