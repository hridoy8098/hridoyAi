"use client";

import { useState } from "react";
import { Activity, Target, TrendingUp, BarChart3, MousePointer, Github, MessageSquare, Mail, Download, ExternalLink, Clock, ArrowUpRight, Filter, Search, Users } from "lucide-react";

export default function AdminAnalyticsEvents({ data, range, onRangeChange, onRefresh }) {
  const { events, conversions, timeSeries } = data;
  const [filterCategory, setFilterCategory] = useState('all');
  const [search, setSearch] = useState('');

  const categories = ['all', 'navigation', 'project', 'service', 'engagement', 'conversion'];

  const filteredEvents = events.filter(event => {
    if (filterCategory !== 'all' && event.event_category !== filterCategory) return false;
    if (search && !event.event_name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const stats = [
    { label: "Total Events", value: events.reduce((sum, e) => sum + (e.count || 0), 0), icon: Activity, color: "blue" },
    { label: "Unique Event Visitors", value: events.reduce((sum, e) => sum + (e.unique_visitors || 0), 0), icon: Users, color: "violet" },
    { label: "Event Categories", value: [...new Set(events.map(e => e.event_category))].length, icon: Target, color: "cyan" },
    { label: "Conversion Rate", value: `${events.length > 0 ? ((events.filter(e => e.event_category === 'conversion').reduce((sum, e) => sum + (e.count || 0), 0) / events.reduce((sum, e) => sum + (e.count || 0), 0)) * 100).toFixed(1) : 0}%`, icon: TrendingUp, color: "amber" }
  ];

  return (
    <div className="admin-analytics-events">
      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            <Activity size={14} />
            Event Analytics
          </span>
          <h1>Event Tracking</h1>
          <p>Track and analyze visitor interactions across your website.</p>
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
        {[
          { label: "Total Events", value: events.reduce((sum, e) => sum + (e.count || 0), 0), icon: Activity, color: "blue" },
          { label: "Unique Event Visitors", value: events.reduce((sum, e) => sum + (e.unique_visitors || 0), 0), icon: Users, color: "violet" },
          { label: "Event Categories", value: [...new Set(events.map(e => e.event_category))].length, icon: Target, color: "cyan" },
          { label: "Conversion Events", value: events.filter(e => e.event_category === 'conversion').reduce((sum, e) => sum + (e.count || 0), 0), icon: TrendingUp, color: "amber" }
        ].map((stat, i) => (
          <div key={stat.label} className={`admin-stat-card accent-${stat.color}`}>
            <div className="admin-stat-icon">
              <stat.icon size={22} />
            </div>
            <div>
              <strong>{stat.value.toLocaleString()}</strong>
              <span>{stat.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-toolbar">
        <div className="admin-search">
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="admin-filter-chips">
          {['all', 'navigation', 'project', 'service', 'engagement', 'conversion'].map(cat => (
            <button
              key={cat}
              className={`admin-filter-chip ${filterCategory === cat ? 'active' : ''}`}
              onClick={() => setFilterCategory(cat)}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <section className="admin-panel">
        <header className="admin-panel-head">
          <div>
            <h2>All Events</h2>
            <p>Detailed breakdown of every tracked event</p>
          </div>
        </header>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Event Name</th>
                <th>Category</th>
                <th>Count</th>
                <th>Unique Visitors</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event, i) => (
                <tr key={i}>
                  <td>
                    <div className="admin-event-cell">
                      <span className={`admin-event-icon accent-${["blue", "violet", "cyan", "amber", "mint", "red"][i % 6]}`}>
                        {getEventIcon(event.event_category)}
                      </span>
                      <strong>{event.event_name}</strong>
                    </div>
                  </td>
                  <td>
                    <span className={`admin-category-badge ${event.event_category}`}>
                      {event.event_category.charAt(0).toUpperCase() + event.event_category.slice(1)}
                    </span>
                  </td>
                  <td>{(event.count || 0).toLocaleString()}</td>
                  <td>{(event.unique_visitors || 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-panel">
        <header className="admin-panel-head">
          <div>
            <h2>Conversions</h2>
            <p>Key business actions and their conversion rates</p>
          </div>
        </header>
        <div className="admin-conversions-grid">
          {conversions.map((conv, i) => (
            <div key={i} className="admin-conversion-card">
              <div className="admin-conversion-header">
                <span className={`admin-conversion-icon accent-${["blue", "violet", "cyan", "amber", "mint", "red"][i % 6]}`}>
                  {getConversionIcon(conv.event_name)}
                </span>
                <div>
                  <strong>{formatConversionName(conv.event_name)}</strong>
                  <small>{conv.count.toLocaleString()} events · {conv.unique_visitors} visitors</small>
                </div>
              </div>
              <div className="admin-conversion-rate">
                <span className="admin-rate-value">{conv.conversion_rate}%</span>
                <span className="admin-rate-label">Conversion Rate</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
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

function getConversionIcon(name) {
  const icons = {
    contact_form_submitted: <Mail size={18} />,
    contact_button_clicked: <MessageSquare size={18} />,
    resume_downloaded: <Download size={18} />,
    project_demo_clicked: <ExternalLink size={18} />,
    hire_me_clicked: <Target size={18} />,
    whatsapp_clicked: <MessageSquare size={18} />,
    email_clicked: <Mail size={18} />
  };
  return icons[name] || <Target size={18} />;
}

function formatConversionName(name) {
  return name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

export default AdminAnalyticsEvents;