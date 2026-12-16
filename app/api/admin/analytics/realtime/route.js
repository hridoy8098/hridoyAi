import { getAdminSession } from "@/lib/auth";
import { dbQuery } from "../../../../../lib/db";
import { getActiveSessions, getActiveSessionsCount } from "../../../../../lib/analytics/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [count, sessions] = await Promise.all([
      getActiveSessionsCount(),
      getActiveSessions(50)
    ]);

    // Get current page views for active sessions
    const sessionTokens = sessions.map(s => `'${s.session_token}'`).join(',');
    let pageViews = [];
    if (sessionTokens.length) {
      pageViews = await dbQuery(
        `SELECT pv.*, s.session_token
         FROM analytics_page_views pv
         JOIN analytics_sessions s ON pv.session_id = s.id
         WHERE s.session_token IN (${sessionTokens}) AND pv.exited_at IS NULL
         ORDER BY pv.entered_at DESC`
      );
    }

    // Group page views by session
    const pageViewsBySession = {};
    for (const pv of pageViews) {
      if (!pageViewsBySession[pv.session_token]) {
        pageViewsBySession[pv.session_token] = [];
      }
      pageViewsBySession[pv.session_token].push(pv);
    }

    // Format sessions with current page info
    const formattedSessions = sessions.map(s => {
      const currentPage = pageViewsBySession[s.session_token]?.[0] || null;
      return {
        id: s.id,
        session_token: s.session_token,
        anonymous_id: s.anonymous_id,
        country: s.country,
        country_name: s.country_name,
        is_returning: s.is_returning,
        device_type: s.device_type,
        browser: s.browser,
        operating_system: s.operating_system,
        landing_page: s.landing_page,
        current_page: currentPage ? {
          url: currentPage.page_url,
          title: currentPage.page_title,
          entered_at: currentPage.entered_at,
          duration_seconds: Math.floor((Date.now() - new Date(currentPage.entered_at).getTime()) / 1000),
          scroll_depth: currentPage.scroll_depth
        } : null,
        referrer: s.referrer,
        utm_source: s.utm_source,
        utm_medium: s.utm_medium,
        utm_campaign: s.utm_campaign,
        started_at: s.started_at,
        last_activity_at: s.last_activity_at,
        session_duration_seconds: Math.floor((Date.now() - new Date(s.started_at).getTime()) / 1000)
      };
    });

    return Response.json({
      active_count: count,
      sessions: formattedSessions
    });
  } catch (error) {
    console.error("[analytics/realtime] Error:", error);
    return Response.json(
      { error: "Could not load real-time data." },
      { status: 500 }
    );
  }
}