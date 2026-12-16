import { redirect } from "next/navigation";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { getAdminSession } from "@/lib/auth";
import { getAdminData } from "@/lib/admin-data";
import { getAnalyticsSettings } from "@/lib/analytics/db";

export const dynamic = "force-dynamic";

export default async function AnalyticsSettingsPage() {
  const session = await getAdminSession().catch(() => null);
  if (!session) redirect("/admin/login");

  let initialData = null;
  let dbError = "";
  let analyticsSettings = {};

  try {
    const [adminData, settings] = await Promise.all([
      getAdminData(),
      getAnalyticsSettings()
    ]);

    analyticsSettings = settings;

    initialData = {
      ...adminData,
      analytics: {
        summary: { unique_visitors: 0, new_visitors: 0, returning_visitors: 0, sessions: 0, page_views: 0, avg_session_duration: 0, pages_per_session: 0, bounce_rate: 0, conversions: { total: 0, contact_form_submissions: 0, contact_button_clicks: 0, resume_downloads: 0, project_demo_clicks: 0, hire_me_clicks: 0, whatsapp_clicks: 0, email_clicks: 0 } },
        traffic: [],
        pages: [],
        devices: { byDevice: [], byBrowser: [], byOS: [] },
        geography: [],
        events: [],
        conversions: [],
        timeSeries: [],
        liveSessions: [],
        settings: analyticsSettings
      }
    };
  } catch (error) {
    console.error("[admin/analytics/settings] Could not load data:", error);
    dbError = "MySQL is not reachable. Start MySQL in XAMPP, then retry.";
    initialData = {
      projects: [],
      services: [],
      skills: [],
      messages: [],
      settings: {},
      analytics: {
        summary: { unique_visitors: 0, new_visitors: 0, returning_visitors: 0, sessions: 0, page_views: 0, avg_session_duration: 0, pages_per_session: 0, bounce_rate: 0, conversions: { total: 0, contact_form_submissions: 0, contact_button_clicks: 0, resume_downloads: 0, project_demo_clicks: 0, hire_me_clicks: 0, whatsapp_clicks: 0, email_clicks: 0 } },
        traffic: [],
        pages: [],
        devices: { byDevice: [], byBrowser: [], byOS: [] },
        geography: [],
        events: [],
        conversions: [],
        timeSeries: [],
        liveSessions: [],
        settings: {}
      }
    };
  }

  return (
    <AdminDashboard
      initialData={initialData}
      user={{ name: session.name, email: session.email }}
      dbError={dbError}
      defaultTab="analytics-settings"
    />
  );
}