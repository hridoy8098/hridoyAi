import { dbQuery } from "@/lib/db";
import {
  getOrCreateVisitor,
  getOrCreateSession,
  trackPageView,
  trackPageExit,
  trackEvent,
  trackEventsBatch,
  updateSessionHeartbeat,
  endSession
} from "@/lib/analytics/db";

export const dynamic = "force-dynamic";

function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}

function hashIp(ip) {
  if (!ip || ip === 'unknown') return null;
  // Simple hash for privacy - in production use crypto.subtle
  let hash = 0;
  for (let i = 0; i < ip.length; i++) {
    const char = ip.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(8, '0');
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { type, payload, events } = body;

  if (!type) {
    return Response.json({ error: "Missing type." }, { status: 400 });
  }

  const ip = getClientIp(request);
  const ipHash = hashIp(ip);

  try {
    switch (type) {
      case 'page_view': {
        const { visitor_id, session_token, page_url, page_title, referrer, utm_params, device_info, is_entry } = payload;

        if (!visitor_id || !session_token || !page_url) {
          return Response.json({ error: "Missing required fields for page_view." }, { status: 400 });
        }

        const visitor = await getOrCreateVisitor(visitor_id, hashIp(ip));
        const session = await getOrCreateSession(visitor.id, session_token, {
          landing_page: page_url,
          referrer: referrer || null,
          utm_source: utm_params?.utm_source || null,
          utm_medium: utm_params?.utm_medium || null,
          utm_campaign: utm_params?.utm_campaign || null,
          utm_content: utm_params?.utm_content || null,
          utm_term: utm_params?.utm_term || null,
          device_type: device_info?.device_type || 'desktop',
          browser: device_info?.browser || null,
          browser_version: device_info?.browser_version || null,
          operating_system: device_info?.operating_system || null,
          screen_resolution: device_info?.screen_resolution || null,
          viewport_width: device_info?.viewport_width || null,
          viewport_height: device_info?.viewport_height || null
        });

        const pageView = await trackPageView({
          visitor_id: visitor.id,
          session_id: session.id,
          page_url,
          page_title,
          referrer: referrer || null,
          utm_params,
          is_entry: is_entry || false
        });

        return Response.json({
          ok: true,
          visitor_id: visitor.id,
          session_id: session.id,
          page_view_id: pageView.page_view_id,
          is_returning: visitor.is_returning
        });
      }

      case 'page_exit': {
        const { visitor_id, session_token, page_view_id, duration_seconds, scroll_depth } = payload;

        if (!page_view_id) {
          return Response.json({ error: "Missing page_view_id." }, { status: 400 });
        }

        await trackPageExit({ page_view_id, duration_seconds, scroll_depth });

        return Response.json({ ok: true });
      }

      case 'event': {
        const { visitor_id, session_token, page_view_id, event_name, event_category, event_properties, page_url } = payload;

        if (!visitor_id || !session_token || !event_name || !event_category) {
          return Response.json({ error: "Missing required fields for event." }, { status: 400 });
        }

        // Verify visitor and session exist
        const visitor = await dbQuery(
          `SELECT id FROM analytics_visitors WHERE anonymous_id = ? LIMIT 1`,
          [visitor_id]
        );
        if (!visitor.length) {
          return Response.json({ error: "Visitor not found." }, { status: 404 });
        }

        const session = await dbQuery(
          `SELECT id FROM analytics_sessions WHERE session_token = ? AND visitor_id = ? LIMIT 1`,
          [session_token, visitor[0].id]
        );
        if (!session.length) {
          return Response.json({ error: "Session not found." }, { status: 404 });
        }

        await trackEvent({
          visitor_id: visitor[0].id,
          session_id: session[0].id,
          page_view_id: page_view_id || null,
          event_name,
          event_category,
          event_properties: event_properties || {},
          page_url
        });

        return Response.json({ ok: true });
      }

      case 'batch': {
        if (!events || !Array.isArray(events) || !events.length) {
          return Response.json({ error: "No events in batch." }, { status: 400 });
        }

        // Validate all events have required fields
        for (const e of events) {
          if (!e.payload?.visitor_id || !e.payload?.session_token || !e.payload?.event_name || !e.payload?.event_category) {
            return Response.json({ error: "Invalid event in batch." }, { status: 400 });
          }
        }

        await trackEventsBatch(events);
        return Response.json({ ok: true, processed: events.length });
      }

      case 'heartbeat': {
        const { visitor_id, session_token, page_view_id, page_url, scroll_depth, is_final } = payload;

        if (!visitor_id || !session_token) {
          return Response.json({ error: "Missing visitor_id or session_token." }, { status: 400 });
        }

        const session = await dbQuery(
          `SELECT id FROM analytics_sessions WHERE session_token = ? LIMIT 1`,
          [session_token]
        );

        if (!session.length) {
          return Response.json({ error: "Session not found." }, { status: 404 });
        }

        await updateSessionHeartbeat(session_token, {
          page_view_id,
          page_url,
          scroll_depth
        });

        if (is_final) {
          await endSession(session_token, { exit_page: page_url });
        }

        return Response.json({ ok: true });
      }

      default:
        return Response.json({ error: `Unknown type: ${type}` }, { status: 400 });
    }
  } catch (error) {
    console.error("[analytics/track] Error:", error);
    return Response.json(
      { error: "Tracking failed. Please try again." },
      { status: 500 }
    );
  }
}