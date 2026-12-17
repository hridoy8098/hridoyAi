/**
 * Analytics Database Operations
 */

import { dbQuery } from "@/lib/db";

/**
 * Get or create visitor
 */
export async function getOrCreateVisitor(anonymousId, ipHash = null) {
  const existing = await dbQuery(
    `SELECT id, anonymous_id, first_seen_at, last_seen_at, is_returning, country, country_name, region, city, ip_hash
     FROM analytics_visitors WHERE anonymous_id = ? LIMIT 1`,
    [anonymousId]
  );

  if (existing.length > 0) {
    const visitor = existing[0];
    const isReturning = visitor.first_seen_at !== visitor.last_seen_at ? 1 : visitor.is_returning;
    return { ...visitor, is_returning: isReturning };
  }

  // Create new visitor
  const result = await dbQuery(
    `INSERT INTO analytics_visitors (anonymous_id, ip_hash, first_seen_at, last_seen_at, is_returning)
     VALUES (?, ?, NOW(), NOW(), 0)`,
    [anonymousId, ipHash]
  );

  return {
    id: result.insertId,
    anonymous_id: anonymousId,
    first_seen_at: new Date().toISOString(),
    last_seen_at: new Date().toISOString(),
    is_returning: 0,
    country: null,
    country_name: null,
    region: null,
    city: null,
    ip_hash: ipHash
  };
}

/**
 * Get or create session
 */
export async function getOrCreateSession(visitorId, sessionToken, data = {}) {
  const existing = await dbQuery(
    `SELECT id, visitor_id, session_token, started_at, ended_at, last_activity_at, landing_page, exit_page, referrer,
            utm_source, utm_medium, utm_campaign, utm_content, utm_term, device_type, browser, browser_version,
            operating_system, screen_resolution, viewport_width, viewport_height, is_active
     FROM analytics_sessions WHERE session_token = ? LIMIT 1`,
    [sessionToken]
  );

  if (existing.length > 0) {
    const session = existing[0];
    // Update last activity
    await dbQuery(
      `UPDATE analytics_sessions SET last_activity_at = NOW() WHERE id = ?`,
      [session.id]
    );
    return { ...session, is_active: 1 };
  }

  // Create new session
  const result = await dbQuery(
    `INSERT INTO analytics_sessions (
      visitor_id, session_token, started_at, last_activity_at, landing_page, referrer,
      utm_source, utm_medium, utm_campaign, utm_content, utm_term,
      device_type, browser, browser_version, operating_system,
      screen_resolution, viewport_width, viewport_height, is_active
    ) VALUES (?, ?, NOW(), NOW(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    [
      visitorId,
      sessionToken,
      data.landing_page || '/',
      data.referrer || null,
      data.utm_source || null,
      data.utm_medium || null,
      data.utm_campaign || null,
      data.utm_content || null,
      data.utm_term || null,
      data.device_type || 'desktop',
      data.browser || null,
      data.browser_version || null,
      data.operating_system || null,
      data.screen_resolution || null,
      data.viewport_width || null,
      data.viewport_height || null
    ]
  );

  return {
    id: result.insertId,
    visitor_id: visitorId,
    session_token: sessionToken,
    started_at: new Date().toISOString(),
    ended_at: null,
    last_activity_at: new Date().toISOString(),
    landing_page: data.landing_page || '/',
    exit_page: null,
    referrer: data.referrer || null,
    utm_source: data.utm_source || null,
    utm_medium: data.utm_medium || null,
    utm_campaign: data.utm_campaign || null,
    utm_content: data.utm_content || null,
    utm_term: data.utm_term || null,
    device_type: data.device_type || 'desktop',
    browser: data.browser || null,
    browser_version: data.browser_version || null,
    operating_system: data.operating_system || null,
    screen_resolution: data.screen_resolution || null,
    viewport_width: data.viewport_width || null,
    viewport_height: data.viewport_height || null,
    is_active: 1
  };
}

/**
 * Track page view
 */
export async function trackPageView(data) {
  const { visitor_id, session_id, page_url, page_title, referrer, utm_params, is_entry } = data;

  // Check if this is a new page view (not a duplicate)
  const existing = await dbQuery(
    `SELECT id FROM analytics_page_views
     WHERE session_id = ? AND page_url = ? AND exited_at IS NULL
     ORDER BY entered_at DESC LIMIT 1`,
    [session_id, page_url]
  );

  if (existing.length > 0) {
    // Update existing page view
    await dbQuery(
      `UPDATE analytics_page_views SET page_title = ?, referrer = ?, is_entry = ? WHERE id = ?`,
      [page_title, referrer, is_entry ? 1 : 0, existing[0].id]
    );
    return { page_view_id: existing[0].id, is_new: false };
  }

  // Create new page view
  const result = await dbQuery(
    `INSERT INTO analytics_page_views (
      visitor_id, session_id, page_url, page_title, referrer, entered_at, is_entry
    ) VALUES (?, ?, ?, ?, ?, NOW(), ?)`,
    [visitor_id, session_id, page_url, page_title, referrer, is_entry ? 1 : 0]
  );

  // If this is an entry page, update session landing page
  if (is_entry) {
    await dbQuery(
      `UPDATE analytics_sessions SET landing_page = ? WHERE id = ?`,
      [page_url, data.session_id]
    );
  }

  return { page_view_id: result.insertId, is_new: true };
}

/**
 * Track page exit
 */
export async function trackPageExit(data) {
  const { page_view_id, duration_seconds, scroll_depth } = data;

  await dbQuery(
    `UPDATE analytics_page_views
     SET exited_at = NOW(), duration_seconds = ?, scroll_depth = ?, is_exit = 1
     WHERE id = ?`,
    [duration_seconds, scroll_depth, page_view_id]
  );
}

/**
 * Track event
 */
export async function trackEvent(data) {
  const { visitor_id, session_id, page_view_id, event_name, event_category, event_properties, page_url } = data;

  await dbQuery(
    `INSERT INTO analytics_events (
      visitor_id, session_id, page_view_id, event_name, event_category, event_properties, page_url, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
    [
      visitor_id,
      session_id,
      page_view_id || null,
      event_name,
      event_category,
      event_properties ? JSON.stringify(event_properties) : null,
      page_url
    ]
  );
}

/**
 * Batch track events
 */
export async function trackEventsBatch(events) {
  if (!events.length) return;

  const values = events.map(e => {
    const d = e.payload;
    return `(${d.visitor_id}, ${d.session_id}, ${d.page_view_id || 'NULL'}, '${d.event_name}', '${d.event_category}', ${d.event_properties ? JSON.stringify(d.event_properties).replace(/'/g, "''") : 'NULL'}, '${d.page_url}', NOW())`;
  }).join(',');

  await dbQuery(
    `INSERT INTO analytics_events (
      visitor_id, session_id, page_view_id, event_name, event_category, event_properties, page_url, created_at
    ) VALUES ${values}`
  );
}

/**
 * Update session heartbeat
 */
export async function updateSessionHeartbeat(sessionToken, data = {}) {
  const updates = ['last_activity_at = NOW()'];
  const params = [];

  if (data.page_url) {
    updates.push('exit_page = ?');
    params.push(data.page_url);
  }
  if (data.scroll_depth !== undefined) {
    // Could update current page view scroll depth
  }

  params.push(sessionToken);
  await dbQuery(
    `UPDATE analytics_sessions SET ${updates.join(', ')} WHERE session_token = ?`,
    params
  );

  // Also update page view scroll depth
  if (data.page_view_id && data.scroll_depth !== undefined) {
    await dbQuery(
      `UPDATE analytics_page_views SET scroll_depth = GREATEST(scroll_depth, ?) WHERE id = ?`,
      [data.scroll_depth, data.page_view_id]
    );
  }
}

/**
 * End session
 */
export async function endSession(sessionToken, data = {}) {
  await dbQuery(
    `UPDATE analytics_sessions SET ended_at = NOW(), exit_page = ?, is_active = 0 WHERE session_token = ?`,
    [data.exit_page || null, sessionToken]
  );
}

/**
 * Get active sessions count
 */
export async function getActiveSessionsCount() {
  const result = await dbQuery(
    `SELECT COUNT(*) as count FROM analytics_sessions WHERE is_active = 1 AND last_activity_at > DATE_SUB(NOW(), INTERVAL 1 MINUTE)`
  );
  return result[0]?.count || 0;
}

/**
 * Get active sessions with details
 */
export async function getActiveSessions(limit = 100) {
  return dbQuery(
    `SELECT s.*, v.anonymous_id, v.country, v.country_name, v.is_returning
     FROM analytics_sessions s
     JOIN analytics_visitors v ON s.visitor_id = v.id
     WHERE s.is_active = 1 AND s.last_activity_at > DATE_SUB(NOW(), INTERVAL 1 MINUTE)
     ORDER BY s.last_activity_at DESC
     LIMIT ?`,
    [limit]
  );
}

/**
 * Get visitor details with sessions
 */
export async function getVisitorDetails(visitorId) {
  const visitor = await dbQuery(
    `SELECT * FROM analytics_visitors WHERE id = ? LIMIT 1`,
    [visitorId]
  );

  if (!visitor.length) return null;

  const sessions = await dbQuery(
    `SELECT * FROM analytics_sessions WHERE visitor_id = ? ORDER BY started_at DESC LIMIT 50`,
    [visitorId]
  );

  const events = await dbQuery(
    `SELECT * FROM analytics_events WHERE visitor_id = ? ORDER BY created_at DESC LIMIT 100`,
    [visitorId]
  );

  return { visitor: visitor[0], sessions, events };
}

/**
 * Get session details with page views and events
 */
export async function getSessionDetails(sessionId) {
  const session = await dbQuery(
    `SELECT s.*, v.anonymous_id, v.country, v.country_name, v.is_returning
     FROM analytics_sessions s
     JOIN analytics_visitors v ON s.visitor_id = v.id
     WHERE s.id = ? LIMIT 1`,
    [sessionId]
  );

  if (!session.length) return null;

  const pageViews = await dbQuery(
    `SELECT * FROM analytics_page_views WHERE session_id = ? ORDER BY entered_at ASC`,
    [sessionId]
  );

  const events = await dbQuery(
    `SELECT * FROM analytics_events WHERE session_id = ? ORDER BY created_at ASC`,
    [sessionId]
  );

  return { session: session[0], pageViews, events };
}

/**
 * Get analytics summary for date range
 */
export async function getAnalyticsSummary(startDate, endDate) {
  // Ensure dates are valid
  const safeStartDate = startDate || new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const safeEndDate = endDate || new Date().toISOString().split('T')[0];
  const [visitors, sessions, pageViews, events, conversions] = await Promise.all([
    dbQuery(
      `SELECT COUNT(DISTINCT v.id) as unique_visitors,
              SUM(CASE WHEN v.is_returning = 1 THEN 1 ELSE 0 END) as returning_visitors,
              SUM(CASE WHEN v.is_returning = 0 THEN 1 ELSE 0 END) as new_visitors
       FROM analytics_visitors v
       JOIN analytics_sessions s ON v.id = s.visitor_id
       WHERE DATE(s.started_at) BETWEEN ? AND ?`,
      [safeStartDate, safeEndDate]
    ),
    dbQuery(
      `SELECT COUNT(*) as sessions,
              AVG(TIMESTAMPDIFF(SECOND, started_at, COALESCE(ended_at, NOW()))) as avg_session_duration
       FROM analytics_sessions
       WHERE DATE(started_at) BETWEEN ? AND ?`,
      [safeStartDate, safeEndDate]
    ),
    dbQuery(
      `SELECT COUNT(*) as page_views FROM analytics_page_views WHERE DATE(entered_at) BETWEEN ? AND ?`,
      [safeStartDate, safeEndDate]
    ),
    dbQuery(
      `SELECT COUNT(*) as events FROM analytics_events WHERE DATE(created_at) BETWEEN ? AND ?`,
      [safeStartDate, safeEndDate]
    ),
    dbQuery(
      `SELECT
        SUM(CASE WHEN event_name = 'contact_form_submitted' THEN 1 ELSE 0 END) as contact_form_submissions,
        SUM(CASE WHEN event_name = 'contact_button_clicked' THEN 1 ELSE 0 END) as contact_button_clicks,
        SUM(CASE WHEN event_name = 'resume_downloaded' THEN 1 ELSE 0 END) as resume_downloads,
        SUM(CASE WHEN event_name = 'project_demo_clicked' THEN 1 ELSE 0 END) as project_demo_clicks,
        SUM(CASE WHEN event_name = 'hire_me_clicked' THEN 1 ELSE 0 END) as hire_me_clicks,
        SUM(CASE WHEN event_name = 'whatsapp_clicked' THEN 1 ELSE 0 END) as whatsapp_clicks,
        SUM(CASE WHEN event_name = 'email_clicked' THEN 1 ELSE 0 END) as email_clicks
       FROM analytics_events
       WHERE DATE(created_at) BETWEEN ? AND ?`,
      [safeStartDate, safeEndDate]
    )
  ]);

  const v = visitors[0] || {};
  const s = sessions[0] || {};
  const p = pageViews[0] || {};
  const c = conversions[0] || {};

  const uniqueVisitors = v.unique_visitors || 0;
  const sessionsCount = s.sessions || 0;
  const pageViewsCount = p.page_views || 0;
  const avgSessionDuration = s.avg_session_duration || 0;
  const pagesPerSession = sessionsCount > 0 ? pageViewsCount / sessionsCount : 0;

  // Bounce rate: sessions with only 1 page view
  const bounceSessions = await dbQuery(
    `SELECT COUNT(DISTINCT session_id) as bounces
     FROM analytics_page_views
     WHERE DATE(entered_at) BETWEEN ? AND ?
     GROUP BY session_id
     HAVING COUNT(*) = 1`,
    [safeStartDate, safeEndDate]
  );
  const bounceCount = bounceSessions.length;
  const bounceRate = sessionsCount > 0 ? (bounceCount / sessionsCount) * 100 : 0;

  return {
    unique_visitors: uniqueVisitors,
    new_visitors: v.new_visitors || 0,
    returning_visitors: v.returning_visitors || 0,
    sessions: sessionsCount,
    page_views: pageViewsCount,
    avg_session_duration: Math.round(avgSessionDuration),
    pages_per_session: Math.round(pagesPerSession * 100) / 100,
    bounce_rate: Math.round(bounceRate * 100) / 100,
    conversions: {
      total: (c.contact_form_submissions || 0) + (c.contact_button_clicks || 0) + (c.resume_downloads || 0) + (c.project_demo_clicks || 0) + (c.hire_me_clicks || 0) + (c.whatsapp_clicks || 0) + (c.email_clicks || 0),
      contact_form_submissions: c.contact_form_submissions || 0,
      contact_button_clicks: c.contact_button_clicks || 0,
      resume_downloads: c.resume_downloads || 0,
      project_demo_clicks: c.project_demo_clicks || 0,
      hire_me_clicks: c.hire_me_clicks || 0,
      whatsapp_clicks: c.whatsapp_clicks || 0,
      email_clicks: c.email_clicks || 0
    }
  };
}

/**
 * Get traffic sources
 */
export async function getTrafficSources(startDate, endDate) {
  return dbQuery(
    `SELECT
      COALESCE(s.utm_source, CASE
        WHEN s.referrer LIKE '%google%' THEN 'google'
        WHEN s.referrer LIKE '%facebook%' THEN 'facebook'
        WHEN s.referrer LIKE '%linkedin%' THEN 'linkedin'
        WHEN s.referrer LIKE '%twitter%' THEN 'twitter'
        WHEN s.referrer LIKE '%youtube%' THEN 'youtube'
        WHEN s.referrer LIKE '%github%' THEN 'github'
        WHEN s.referrer = '' OR s.referrer IS NULL THEN 'direct'
        ELSE 'referral'
      END) as source,
      s.utm_medium as medium,
      s.utm_campaign as campaign,
      COUNT(DISTINCT s.session_token) as sessions,
      COUNT(DISTINCT v.id) as visitors,
      COUNT(pv.id) as page_views
    FROM analytics_sessions s
    JOIN analytics_visitors v ON s.visitor_id = v.id
    LEFT JOIN analytics_page_views pv ON s.id = pv.session_id
    WHERE DATE(s.started_at) BETWEEN ? AND ?
    GROUP BY source, medium, campaign
    ORDER BY sessions DESC`,
    [startDate, endDate]
  );
}

/**
 * Get page analytics
 */
export async function getPageAnalytics(startDate, endDate) {
  return dbQuery(
    `SELECT
      page_path,
      page_title,
      COUNT(*) as views,
      COUNT(DISTINCT visitor_id) as unique_visitors,
      SUM(CASE WHEN is_entry = 1 THEN 1 ELSE 0 END) as entries,
      SUM(CASE WHEN is_exit = 1 THEN 1 ELSE 0 END) as exits,
      AVG(duration_seconds) as avg_time_on_page,
      (SUM(CASE WHEN is_exit = 1 AND duration_seconds < 10 THEN 1 ELSE 0 END) / COUNT(*)) * 100 as bounce_rate
    FROM analytics_page_views
    WHERE DATE(entered_at) BETWEEN ? AND ?
    GROUP BY page_path, page_title
    ORDER BY views DESC
    LIMIT 50`,
    [startDate, endDate]
  );
}

/**
 * Get device analytics
 */
export async function getDeviceAnalytics(startDate, endDate) {
  const [byDevice, byBrowser, byOS] = await Promise.all([
    dbQuery(
      `SELECT device_type, COUNT(DISTINCT v.id) as visitors, COUNT(*) as sessions, COUNT(pv.id) as page_views
       FROM analytics_sessions s
       JOIN analytics_visitors v ON s.visitor_id = v.id
       LEFT JOIN analytics_page_views pv ON s.id = pv.session_id
       WHERE DATE(s.started_at) BETWEEN ? AND ?
       GROUP BY device_type`,
      [startDate, endDate]
    ),
    dbQuery(
      `SELECT browser, COUNT(DISTINCT v.id) as visitors, COUNT(*) as sessions
       FROM analytics_sessions s
       JOIN analytics_visitors v ON s.visitor_id = v.id
       WHERE DATE(s.started_at) BETWEEN ? AND ? AND browser IS NOT NULL
       GROUP BY browser
       ORDER BY visitors DESC
       LIMIT 10`,
      [startDate, endDate]
    ),
    dbQuery(
      `SELECT operating_system, COUNT(DISTINCT v.id) as visitors, COUNT(*) as sessions
       FROM analytics_sessions s
       JOIN analytics_visitors v ON s.visitor_id = v.id
       WHERE DATE(s.started_at) BETWEEN ? AND ? AND operating_system IS NOT NULL
       GROUP BY operating_system
       ORDER BY visitors DESC
       LIMIT 10`,
      [startDate, endDate]
    )
  ]);

  return { byDevice, byBrowser, byOS };
}

/**
 * Get geographic analytics
 */
export async function getGeographicAnalytics(startDate, endDate) {
  return dbQuery(
    `SELECT
      v.country,
      v.country_name,
      v.region,
      v.city,
      COUNT(DISTINCT v.id) as visitors,
      COUNT(*) as sessions,
      COUNT(pv.id) as page_views
    FROM analytics_sessions s
    JOIN analytics_visitors v ON s.visitor_id = v.id
    LEFT JOIN analytics_page_views pv ON s.id = pv.session_id
    WHERE DATE(s.started_at) BETWEEN ? AND ? AND v.country IS NOT NULL
    GROUP BY v.country, v.country_name, v.region, v.city
    ORDER BY visitors DESC
    LIMIT 50`,
    [startDate, endDate]
  );
}

/**
 * Get event analytics
 */
export async function getEventAnalytics(startDate, endDate) {
  return dbQuery(
    `SELECT
      event_name,
      event_category,
      COUNT(*) as count,
      COUNT(DISTINCT visitor_id) as unique_visitors
    FROM analytics_events
    WHERE DATE(created_at) BETWEEN ? AND ?
    GROUP BY event_name, event_category
    ORDER BY count DESC`,
    [startDate, endDate]
  );
}

/**
 * Get conversion analytics
 */
export async function getConversionAnalytics(startDate, endDate) {
  const conversions = await dbQuery(
    `SELECT
      event_name,
      COUNT(*) as count,
      COUNT(DISTINCT visitor_id) as unique_visitors
    FROM analytics_events
    WHERE DATE(created_at) BETWEEN ? AND ?
      AND event_name IN ('contact_form_submitted', 'contact_button_clicked', 'resume_downloaded', 'project_demo_clicked', 'hire_me_clicked', 'whatsapp_clicked', 'email_clicked')
    GROUP BY event_name`,
    [startDate, endDate]
  );

  // Get total sessions for conversion rate
  const totalSessions = await dbQuery(
    `SELECT COUNT(*) as total FROM analytics_sessions WHERE DATE(started_at) BETWEEN ? AND ?`,
    [startDate, endDate]
  );

  const total = totalSessions[0]?.total || 1;

  return conversions.map(c => ({
    ...c,
    conversion_rate: Math.round((c.count / total) * 10000) / 100
  }));
}

/**
 * Get time series data for charts
 */
export async function getTimeSeries(startDate, endDate, metric = 'visitors') {
  let selectClause = '';
  let fromClause = '';
  let joinClause = '';

  switch (metric) {
    case 'visitors':
      selectClause = 'COUNT(DISTINCT v.id) as value';
      fromClause = 'analytics_visitors v JOIN analytics_sessions s ON v.id = s.visitor_id';
      break;
    case 'sessions':
      selectClause = 'COUNT(*) as value';
      fromClause = 'analytics_sessions';
      break;
    case 'page_views':
      selectClause = 'COUNT(*) as value';
      fromClause = 'analytics_page_views';
      break;
    default:
      selectClause = 'COUNT(DISTINCT v.id) as value';
      fromClause = 'analytics_visitors v JOIN analytics_sessions s ON v.id = s.visitor_id';
  }

  return dbQuery(
    `SELECT DATE(created_at) as date, ${selectClause}
     FROM ${fromClause}
     WHERE DATE(created_at) BETWEEN ? AND ?
     GROUP BY DATE(created_at)
     ORDER BY date ASC`,
    [startDate, endDate]
  );
}

/**
 * Get analytics settings
 */
export async function getAnalyticsSettings() {
  const settings = await dbQuery('SELECT setting_key, setting_value FROM analytics_settings');
  return Object.fromEntries(settings.map(s => [s.setting_key, s.setting_value]));
}

/**
 * Update analytics setting
 */
export async function updateAnalyticsSetting(key, value) {
  await dbQuery(
    `INSERT INTO analytics_settings (setting_key, setting_value) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
    [key, value]
  );
}

/**
 * Cleanup old analytics data
 */
export async function cleanupOldData(retentionDays) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

  await dbQuery(`DELETE FROM analytics_events WHERE created_at < ?`, [cutoffDate]);
  await dbQuery(`DELETE FROM analytics_page_views WHERE entered_at < ?`, [cutoffDate]);
  await dbQuery(`DELETE FROM analytics_sessions WHERE started_at < ?`, [cutoffDate]);
  await dbQuery(`DELETE FROM analytics_visitors WHERE last_seen_at < ?`, [cutoffDate]);

  return { deleted: true, cutoff_date: cutoffDate.toISOString() };
}