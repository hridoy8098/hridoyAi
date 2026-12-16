import { getAdminSession } from "@/lib/auth";
import {
  getAnalyticsSummary,
  getTrafficSources,
  getPageAnalytics,
  getDeviceAnalytics,
  getGeographicAnalytics,
  getEventAnalytics,
  getConversionAnalytics,
  getTimeSeries,
  getAnalyticsSettings
} from "@/lib/analytics/db";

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

export async function GET(request) {
  const adminSession = await getAdminSession();
  if (!adminSession) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'summary';
  const range = searchParams.get('range') || '7d';

  const { startDate, endDate } = parseDateRange(range);

  try {
    switch (type) {
      case 'summary': {
        const data = await getAnalyticsSummary(startDate, endDate);
        return Response.json({ ok: true, data, range, startDate, endDate });
      }

      case 'traffic': {
        const data = await getTrafficSources(startDate, endDate);
        return Response.json({ ok: true, data, range, startDate, endDate });
      }

      case 'pages': {
        const data = await getPageAnalytics(startDate, endDate);
        return Response.json({ ok: true, data, range, startDate, endDate });
      }

      case 'devices': {
        const data = await getDeviceAnalytics(startDate, endDate);
        return Response.json({ ok: true, data, range, startDate, endDate });
      }

      case 'geography': {
        const data = await getGeographicAnalytics(startDate, endDate);
        return Response.json({ ok: true, data, range, startDate, endDate });
      }

      case 'events': {
        const data = await getEventAnalytics(startDate, endDate);
        return Response.json({ ok: true, data, range, startDate, endDate });
      }

      case 'conversions': {
        const data = await getConversionAnalytics(startDate, endDate);
        return Response.json({ ok: true, data, range, startDate, endDate });
      }

      case 'timeseries': {
        const metric = searchParams.get('metric') || 'visitors';
        const data = await getTimeSeries(startDate, endDate, metric);
        return Response.json({ ok: true, data, range, startDate, endDate, metric });
      }

      case 'settings': {
        const data = await getAnalyticsSettings();
        return Response.json({ ok: true, data });
      }

      default:
        return Response.json({ error: `Unknown type: ${type}` }, { status: 400 });
    }
  } catch (error) {
    console.error("[analytics/data] Error:", error);
    return Response.json(
      { error: "Could not load analytics data." },
      { status: 500 }
    );
  }
}