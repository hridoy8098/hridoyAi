"use client";

import { useState } from "react";
import { MousePointer, ExternalLink, BarChart3, Activity, TrendingUp, ChevronRight, Clock, ArrowUpRight, Users } from "lucide-react";

export default function AdminAnalyticsPages({ data, range, onRangeChange, onRefresh }) {
  const { pages, timeSeries } = data;
  const [sortBy, setSortBy] = useState('views');
  const [sortDir, setSortDir] = useState('desc');

  const sortedPages = [...pages].sort((a, b) => {
    const aVal = a[sortBy] || 0;
    const bVal = b[sortBy] || 0;
    return sortDir === 'desc' ? bVal - aVal : aVal - bVal;
  });

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDir(sortDir === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(field);
      setSortDir('desc');
    }
  };

  const stats = [
    { label: "Total Views", value: pages.reduce((sum, p) => sum + (p.views || 0), 0), icon: MousePointer, color: "blue" },
    { label: "Unique Visitors", value: pages.reduce((sum, p) => sum + (p.unique_visitors || 0), 0), icon: Users, color: "violet" },
    { label: "Entries", value: pages.reduce((sum, p) => sum + (p.entries || 0), 0), icon: ArrowUpRight, color: "cyan" },
    { label: "Exits", value: pages.reduce((sum, p) => sum + (p.exits || 0), 0), icon: ArrowUpRight, color: "amber" },
  ];

  return (
    <div className="admin-analytics-pages">
      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            <BarChart3 size={14} />
            Page Analytics
          </span>
          <h1>Page Performance</h1>
          <p>Analyze how each page performs and where visitors spend their time.</p>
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

      <section className="admin-panel">
        <header className="admin-panel-head">
          <div>
            <h2>All Pages</h2>
            <p>Performance metrics for every page on your website</p>
          </div>
        </header>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('views')} style={{ cursor: 'pointer' }}>
                  Page <ChevronRight size={12} />
                </th>
                <th onClick={() => handleSort('views')} style={{ cursor: 'pointer' }}>
                  Views {sortBy === 'views' && (sortDir === 'desc' ? '↓' : '↑')}
                </th>
                <th onClick={() => handleSort('unique_visitors')} style={{ cursor: 'pointer' }}>
                  Unique Visitors {sortBy === 'unique_visitors' && (sortDir === 'desc' ? '↓' : '↑')}
                </th>
                <th onClick={() => handleSort('entries')} style={{ cursor: 'pointer' }}>
                  Entries {sortBy === 'entries' && (sortDir === 'desc' ? '↓' : '↑')}
                </th>
                <th onClick={() => handleSort('exits')} style={{ cursor: 'pointer' }}>
                  Exits {sortBy === 'exits' && (sortDir === 'desc' ? '↓' : '↑')}
                </th>
                <th onClick={() => handleSort('avg_time_on_page_seconds')} style={{ cursor: 'pointer' }}>
                  Avg Time {sortBy === 'avg_time_on_page_seconds' && (sortDir === 'desc' ? '↓' : '↑')}
                </th>
                <th onClick={() => handleSort('bounce_rate')} style={{ cursor: 'pointer' }}>
                  Bounce Rate {sortBy === 'bounce_rate' && (sortDir === 'desc' ? '↓' : '↑')}
                </th>
              </tr>
            </thead>
            <tbody>
              {pages.map((page, i) => (
                <tr key={i}>
                  <td className="admin-page-cell">
                    <div>
                      <strong>{page.page_title || page.page_path}</strong>
                      <small>{page.page_path}</small>
                    </div>
                  </td>
                  <td>{(page.views || 0).toLocaleString()}</td>
                  <td>{(page.unique_visitors || 0).toLocaleString()}</td>
                  <td>{(page.entries || 0).toLocaleString()}</td>
                  <td>{(page.exits || 0).toLocaleString()}</td>
                  <td>{page.avg_time_on_page_seconds ? formatDuration(page.avg_time_on_page_seconds) : '—'}</td>
                  <td>
                    <span className={`admin-bounce-rate ${(page.bounce_rate || 0) > 70 ? 'high' : (page.bounce_rate || 0) > 50 ? 'medium' : 'low'}`}>
                      {(page.bounce_rate || 0).toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function formatDuration(seconds) {
  if (!seconds) return '—';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

export default AdminAnalyticsPages;