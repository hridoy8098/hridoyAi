import { redirect } from "next/navigation";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { getAdminSession } from "@/lib/auth";
import { getAdminData } from "@/lib/admin-data";
import { getAnalyticsSummary, getTrafficSources, getPageAnalytics, getDeviceAnalytics, getGeographicAnalytics, getEventAnalytics, getConversionAnalytics, getTimeSeries } from "@/lib/analytics/db";

export const dynamic = "force-dynamic";

export default async function AnalyticsOverviewPage() {
  const session = await getAdminSession().catch(() => null);
  if (!session) redirect("/admin/login");

  let initialData = null;
  let dbError = "";

  try {
    const [adminData, summary, traffic, pages, devices, geography, events, conversions, timeSeries] = await Promise.all([
      getAdminData(),
      getAnalyticsSummary('7d'),
      getTrafficSources('7d'),
      getPageAnalytics('7d'),
      getDeviceAnalytics('7d'),
      getGeographicAnalytics('7d'),
      getEventAnalytics('7d'),
      getConversionAnalytics('7d'),
      getTimeSeries('7d', 'visitors')
    ]);

    initialData = {
      ...adminData,
      analytics: {
        summary,
        traffic,
        pages,
        devices,
        geography,
        events,
        conversions,
        timeSeries,
        liveSessions: [] // Will be populated by real-time API
      }
    };
  } catch (error) {
    console.error("[admin/analytics/overview] Could not load data:", error);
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
        liveSessions: []
      }
    };
  }

  return (
    <AdminDashboard
      initialData={initialData}
      user={{ name: session.name, email: session.email }}
      dbError={dbError}
      defaultTab="analytics-overview"
    />
  );
}