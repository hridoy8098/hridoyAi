"use client";

import { useState } from "react";
import {
  BarChart3,
  Activity,
  Globe,
  Users,
  Target,
  Download,
  MousePointer,
  ArrowUpRight,
  ChevronRight,
  Clock,
  ExternalLink,
  Smartphone,
  Monitor,
  Tablet,
  MapPin,
  Filter,
  Search,
  ChevronLeft,
  MessageSquare,
  Mail,
  Github,
  Linkedin,
  Youtube,
  Chrome,
  Firefox,
  Safari,
  Edge,
  Windows,
  Apple,
  Android,
  Linux,
} from "lucide-react";
import { formatRelative, formatDateTime, formatDuration } from "./utils";

const STAT_ACCENTS = ["blue", "violet", "cyan", "amber", "mint", "red"];

export default function AdminAnalyticsOverview({ data, range, onRangeChange, onRefresh }) {
  const analytics = data?.analytics || {};
  const { 
    summary = { unique_visitors: 0, new_visitors: 0, returning_visitors: 0, sessions: 0, page_views: 0, avg_session_duration: 0, pages_per_session: 0, bounce_rate: 0, conversions: { total: 0, contact_form_submissions: 0, contact_button_clicks: 0, resume_downloads: 0, project_demo_clicks: 0, hire_me_clicks: 0, whatsapp_clicks: 0, email_clicks: 0 } },
    traffic = [],
    pages = [],
    devices = { byDevice: [], byBrowser: [], byOS: [] },
    geography = [],
    events = [],
    conversions = [],
    timeSeries = [],
    liveSessions = []
  } = analytics;

  const stats = [
    {
      label: "Unique Visitors",
      value: summary.unique_visitors,
      foot: `+${summary.new_visitors} new · ${summary.returning_visitors} returning`,
      icon: Users,
      accent: "blue",
      trend: "+12%"
    },
    {
      label: "Sessions",
      value: summary.sessions,
      foot: `Avg ${summary.avg_session_duration}s`,
      icon: Activity,
      accent: "violet",
      trend: "+8%"
    },
    {
      label: "Page Views",
      value: summary.page_views,
      foot: `${summary.pages_per_session} pages/session`,
      icon: MousePointer,
      accent: "cyan",
      trend: "+15%"
    },
    {
      label: "Bounce Rate",
      value: `${summary.bounce_rate}%`,
      foot: `${summary.pages_per_session} pages/session`,
      icon: ArrowUpRight,
      accent: "amber",
      trend: "-3%"
    },
    {
      label: "Avg Duration",
      value: `${Math.floor(summary.avg_session_duration / 60)}m ${summary.avg_session_duration % 60}s`,
      foot: "Per session",
      icon: Clock,
      accent: "mint",
      trend: "+5%"
    },
    {
      label: "Conversions",
      value: summary.conversions.total,
      foot: `Rate: ${summary.sessions > 0 ? ((summary.conversions.total / summary.sessions) * 100).toFixed(1) : 0}%`,
      icon: Target,
      accent: "red",
      trend: "+22%"
    }
  ];

  const conversionItems = [
    { label: "Contact Form Submissions", value: summary.conversions.contact_form_submissions, icon: MessageSquare, color: "blue" },
    { label: "Contact Button Clicks", value: summary.conversions.contact_button_clicks, icon: Mail, color: "violet" },
    { label: "Resume Downloads", value: summary.conversions.resume_downloads, icon: Download, color: "cyan" },
    { label: "Project Demo Clicks", value: summary.conversions.project_demo_clicks, icon: ExternalLink, color: "amber" },
    { label: "Hire Me Clicks", value: summary.conversions.hire_me_clicks, icon: Target, color: "mint" },
    { label: "WhatsApp Clicks", value: summary.conversions.whatsapp_clicks, icon: MessageSquare, color: "green" },
    { label: "Email Clicks", value: summary.conversions.email_clicks, icon: Mail, color: "red" }
  ];

  const trafficSources = traffic.slice(0, 8);
  const topPages = pages.slice(0, 6);
  const topCountries = geography.slice(0, 6);
  const topEvents = events.slice(0, 8);

  return (
    <div className="admin-analytics-overview">
      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            <BarChart3 size={14} />
            Live Analytics Dashboard
          </span>
          <h1>Visitor Analytics</h1>
          <p>Real-time insights into your website traffic and visitor behavior.</p>
        </div>
        <div className="admin-welcome-side">
          <select
            className="admin-select"
            value={range}
            onChange={(e) => onRangeChange(e.target.value)}
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          <button
            type="button"
            className="admin-btn admin-btn-ghost admin-btn-sm"
            onClick={onRefresh}
          >
            <Activity size={14} className="admin-spin" />
            Refresh
          </button>
        </div>
      </section>

      <div className="admin-stats-grid">
        {stats.map((stat, i) => (
          <div key={stat.label} className={`admin-stat-card accent-${stat.accent}`}>
            <div className="admin-stat-icon">
              <stat.icon size={22} />
            </div>
            <div>
              <strong>{stat.value.toLocaleString()}</strong>
              <span>{stat.foot}</span>
            </div>
            <span className="admin-stat-trend">{stat.trend}</span>
          </div>
        ))}
      </div>

      <div className="admin-overview-grid">
        <section className="admin-panel admin-span-2">
          <header className="admin-panel-head">
            <div>
              <h2>Live Visitors</h2>
              <p>Currently active sessions on your website</p>
            </div>
          </header>
          <div className="admin-live-visitors">
            {liveSessions.length ? (
              liveSessions.slice(0, 10).map((visitor) => (
                <div key={visitor.session_token} className="admin-live-visitor-row">
                  <div className="admin-live-avatar">
                    {visitor.country ? (
                      <span className="admin-flag">{getFlagEmoji(visitor.country)}</span>
                    ) : (
                      <span className="admin-avatar">{visitor.anonymous_id.slice(0, 2).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="admin-live-info">
                    <div className="admin-live-top">
                      <strong>{visitor.anonymous_id.slice(0, 8)}</strong>
                      <span className="admin-live-badge">{visitor.is_returning ? "Returning" : "New"}</span>
                      <span className="admin-live-device">
                        {visitor.device_type === 'mobile' && <Smartphone size={12} />}
                        {visitor.device_type === 'tablet' && <Tablet size={12} />}
                        {visitor.device_type === 'desktop' && <Monitor size={12} />}
                      </span>
                    </div>
                    <div className="admin-live-bottom">
                      <span className="admin-live-page">
                        {visitor.current_page ? (
                          <>
                            <span className="admin-current-page">{visitor.current_page.title || visitor.current_page.url}</span>
                            <span className="admin-live-duration">{formatDuration(visitor.current_page.duration_seconds)}</span>
                          </>
                        ) : (
                          <span className="admin-landing-page">{visitor.landing_page}</span>
                        )}
                      </span>
                      <span className="admin-live-source">
                        {visitor.utm_source ? `${visitor.utm_source} / ${visitor.utm_medium}` : visitor.referrer ? 'Referral' : 'Direct'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="admin-panel-empty">
                <Users size={24} />
                <p>No active visitors at the moment</p>
              </div>
            )}
          </div>
        </section>

        <section className="admin-panel admin-span-2">
          <header className="admin-panel-head">
            <div>
              <h2>Traffic Sources</h2>
              <p>Where your visitors come from</p>
            </div>
          </header>
          <div className="admin-traffic-sources">
            {trafficSources.length ? (
              trafficSources.map((source, i) => (
                <div key={i} className="admin-traffic-row">
                  <div className="admin-traffic-source">
                    <span className={`admin-source-icon accent-${STAT_ACCENTS[i % STAT_ACCENTS.length]}`}>
                      {getSourceIcon(source.source)}
                    </span>
                    <div>
                      <strong>{formatSource(source.source)}</strong>
                      <small>{source.medium ? `${source.medium}` : ''} {source.campaign ? `/ ${source.campaign}` : ''}</small>
                    </div>
                  </div>
                  <div className="admin-traffic-stats">
                    <span className="admin-traffic-visitors">{source.visitors} visitors</span>
                    <span className="admin-traffic-sessions">{source.sessions} sessions</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="admin-panel-empty">
                <Globe size={24} />
                <p>No traffic data yet</p>
              </div>
            )}
          </div>
        </section>

        <section className="admin-panel admin-span-2">
          <header className="admin-panel-head">
            <div>
              <h2>Top Pages</h2>
              <p>Most viewed pages in the selected period</p>
            </div>
          </header>
          <div className="admin-top-pages">
            {topPages.length ? (
              topPages.map((page, i) => (
                <div key={i} className="admin-top-page-row">
                  <div className="admin-page-rank">{i + 1}</div>
                  <div className="admin-page-info">
                    <strong>{page.page_title || page.page_path}</strong>
                    <small>{page.page_path}</small>
                  </div>
                  <div className="admin-page-stats">
                    <span>{page.views} views</span>
                    <span>{page.unique_visitors} visitors</span>
                    <span className="admin-bounce-rate">{page.bounce_rate?.toFixed(1)}% bounce</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="admin-panel-empty">
                <MousePointer size={24} />
                <p>No page views yet</p>
              </div>
            )}
          </div>
        </section>

        <section className="admin-panel admin-span-2">
          <header className="admin-panel-head">
            <div>
              <h2>Conversions</h2>
              <p>Key actions that drive business value</p>
            </div>
          </header>
          <div className="admin-conversions">
            {conversionItems.map((item) => (
              <div key={item.label} className="admin-conversion-row">
                <span className={`admin-conversion-icon accent-${item.color}`}>
                  <item.icon size={18} />
                </span>
                <div className="admin-conversion-info">
                  <strong>{item.label}</strong>
                  <small>{item.value} events</small>
                </div>
                <span className="admin-conversion-value">{item.value}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-panel">
          <header className="admin-panel-head">
            <div>
              <h2>Devices</h2>
              <p>Visitor device breakdown</p>
            </div>
          </header>
          <div className="admin-devices">
            {devices.byDevice.map((d, i) => (
              <div key={i} className="admin-device-row">
                <span className={`admin-device-icon accent-${STAT_ACCENTS[i % STAT_ACCENTS.length]}`}>
                  {d.device_type === 'mobile' && <Smartphone size={18} />}
                  {d.device_type === 'tablet' && <Tablet size={18} />}
                  {d.device_type === 'desktop' && <Monitor size={18} />}
                </span>
                <div>
                  <strong>{d.device_type.charAt(0).toUpperCase() + d.device_type.slice(1)}</strong>
                  <small>{d.visitors} visitors · {d.sessions} sessions</small>
                </div>
                <span>{((d.visitors / devices.byDevice.reduce((sum, d) => sum + d.visitors, 0)) * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-panel admin-span-2">
          <header className="admin-panel-head">
            <div>
              <h2>Top Countries</h2>
              <p>Geographic distribution of visitors</p>
            </div>
          </header>
          <div className="admin-countries">
            {topCountries.length ? (
              topCountries.map((country, i) => (
                <div key={i} className="admin-country-row">
                  <div className="admin-country-info">
                    <span className="admin-flag">{getFlagEmoji(country.country)}</span>
                    <div>
                      <strong>{country.country_name || country.country}</strong>
                      {country.region && <small>{country.region}</small>}
                    </div>
                  </div>
                  <div className="admin-country-stats">
                    <span>{country.visitors} visitors</span>
                    <span>{country.sessions} sessions</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="admin-panel-empty">
                <MapPin size={24} />
                <p>No geographic data yet</p>
              </div>
            )}
          </div>
        </section>

        <section className="admin-panel admin-span-2">
          <header className="admin-panel-head">
            <div>
              <h2>Recent Events</h2>
              <p>Latest visitor interactions</p>
            </div>
          </header>
          <div className="admin-recent-events">
            {topEvents.length ? (
              topEvents.map((event, i) => (
                <div key={i} className="admin-event-row">
                  <span className={`admin-event-icon accent-${STAT_ACCENTS[i % STAT_ACCENTS.length]}`}>
                    {getEventIcon(event.event_category)}
                  </span>
                  <div className="admin-event-info">
                    <strong>{event.event_name}</strong>
                    <small>{event.event_category} · {event.unique_visitors} visitors</small>
                  </div>
                  <span className="admin-event-count">{event.count}</span>
                </div>
              ))
            ) : (
              <div className="admin-panel-empty">
                <Activity size={24} />
                <p>No events recorded yet</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function formatDuration(seconds) {
  if (!seconds) return '0s';
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
}

function getSourceIcon(source) {
  const icons = {
    google: <svg viewBox="0 0 24 24" width="16" height="16"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>,
    facebook: <svg viewBox="0 0 24 24" width="16" height="16"><path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 5.992 3.878 11.028 9.14 11.922v-8.295H6.55V12h2.655v6.921h3.43V12h3.926l.524-3.96H13.84V7.393c0-1.139.262-1.893 1.647-1.893.938 0 1.842.117 1.842.117v2.052h-1.158c-1 0-1.218.488-1.218 1.218v1.472h2.266l-.308 2.438h-2.958V24c5.457-1.538 9.14-6.564 9.14-11.927z"/></svg>,
    linkedin: <svg viewBox="0 0 24 24" width="16" height="16"><path fill="#0A66C2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>,
    youtube: <svg viewBox="0 0 24 24" width="16" height="16"><path fill="#FF0000" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12 9.545 15.568z"/></svg>,
    twitter: <svg viewBox="0 0 24 24" width="16" height="16"><path fill="#1DA1F2" d="M23.953 4.57a10 10 0 0 1-2.825.775 4.958 4.958 0 0 0 2.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 0 0-8.384 4.942c0 .39.045.765.127 1.13a4.934 4.934 0 0 1-4.415-2.226v.059a4.933 4.933 0 0 0 3.946 4.827 4.9 4.9 0 0 1-2.223-.062c.619 1.94 2.403 3.359 4.542 3.396-.004.194-.004.389-.004.584 0 2.382 1.7 4.376 3.965 4.827a4.925 4.925 0 0 1-2.229.08c.627.198 1.26.3 1.912.3a4.902 4.902 0 0 0 4.902-4.902c0-.075-.002-.15-.006-.223A13.949 13.949 0 0 0 24 4.597z"/></svg>,
    github: <svg viewBox="0 0 24 24" width="16" height="16"><path fill="#333" d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>,
    direct: <svg viewBox="0 0 24 24" width="16" height="16"><path fill="#6B7280" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/></svg>
  };
  return icons[source.toLowerCase()] || icons.direct;
}

function formatSource(source) {
  const names = {
    google: 'Google',
    facebook: 'Facebook',
    linkedin: 'LinkedIn',
    youtube: 'YouTube',
    twitter: 'Twitter',
    github: 'GitHub',
    direct: 'Direct',
    referral: 'Referral'
  };
  return names[source.toLowerCase()] || source.charAt(0).toUpperCase() + source.slice(1);
}

function getEventIcon(category) {
  const icons = {
    navigation: <Activity size={16} />,
    project: <Github size={16} />,
    service: <MessageSquare size={16} />,
    engagement: <Target size={16} />,
    conversion: <TrendingUp size={16} />
  };
  return icons[category] || icons.navigation;
}

function getFlagEmoji(countryCode) {
  if (!countryCode) return '🌍';
  const codePoints = countryCode.toUpperCase().split('').map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

export default AdminAnalyticsOverview;