import { redirect } from "next/navigation";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { getAdminSession } from "@/lib/auth";
import { getAdminData } from "@/lib/admin-data";
import { getAnalyticsSummary, getTrafficSources, getPageAnalytics, getDeviceAnalytics, getGeographicAnalytics, getEventAnalytics, getConversionAnalytics, getTimeSeries } from "@/lib/analytics/db";

export const dynamic = "force-dynamic";

function parseDateRange(range) {
  const now = new Date();
  let startDate, endDate;

  switch (range) {
    case 'today':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      break;
    case 'yesterday':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case '7d':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      break;
    case '30d':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      break;
    case '90d':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 89);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      break;
    default:
      // Custom range: format "YYYY-MM-DD,YYYY-MM-DD"
      const [start, end] = range.split(',');
      if (start && end) {
        startDate = new Date(start);
        endDate = new Date(end);
        endDate.setDate(endDate.getDate() + 1); // Include end date
      } else {
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      }
  }

  const formatDate = (d) => d.toISOString().split('T')[0];
  return { startDate: formatDate(startDate), endDate: formatDate(endDate) };
}

export default async function AnalyticsOverviewPage() {
  const session = await getAdminSession().catch(() => null);
  if (!session) redirect("/admin/login");

  let initialData = null;
  let dbError = "";

  try {
    const range = '7d';
    const { startDate, endDate } = parseDateRange(range);
    
    const [adminData, summary, traffic, pages, devices, geography, events, conversions, timeSeries] = await Promise.all([
      getAdminData(),
      getAnalyticsSummary(startDate, endDate),
      getTrafficSources(startDate, endDate),
      getPageAnalytics(startDate, endDate),
      getDeviceAnalytics(startDate, endDate),
      getGeographicAnalytics(startDate, endDate),
      getEventAnalytics(startDate, endDate),
      getConversionAnalytics(startDate, endDate),
      getTimeSeries(startDate, endDate, 'visitors')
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