"use client";

import { useState } from "react";
import { MapPin, Globe, Users, Activity, BarChart3, ChevronRight, ArrowUpRight, Filter } from "lucide-react";

export default function AdminAnalyticsGeography({ data, range, onRangeChange, onRefresh }) {
  const { geography, timeSeries } = data;
  const [search, setSearch] = useState('');

  const filteredGeo = geography.filter(geo => {
    if (!search) return true;
    const query = search.toLowerCase();
    return (
      (geo.country_name || '').toLowerCase().includes(query) ||
      (geo.region || '').toLowerCase().includes(query) ||
      (geo.city || '').toLowerCase().includes(query) ||
      (geo.country || '').toLowerCase().includes(query)
    );
  });

  const stats = [
    { label: "Countries", value: geography.length, icon: Globe, color: "blue" },
    { label: "Total Visitors", value: geography.reduce((sum, g) => sum + (g.visitors || 0), 0), icon: Users, color: "violet" },
    { label: "Total Sessions", value: geography.reduce((sum, g) => sum + (g.sessions || 0), 0), icon: Activity, color: "cyan" },
    { label: "Page Views", value: geography.reduce((sum, g) => sum + (g.page_views || 0), 0), icon: MousePointer, color: "amber" }
  ];

  return (
    <div className="admin-analytics-geography">
      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            <Globe size={14} />
            Geographic Analytics
          </span>
          <h1>Visitor Locations</h1>
          <p>See where your visitors come from around the world.</p>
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
            <h2>Countries</h2>
            <p>Visitor distribution by country</p>
          </div>
        </header>
        <div className="admin-toolbar">
          <div className="admin-search">
            <input
              type="text"
              placeholder="Search countries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Country</th>
                <th>Region</th>
                <th>City</th>
                <th>Visitors</th>
                <th>Sessions</th>
                <th>Page Views</th>
                <th>Pages/Session</th>
              </tr>
            </thead>
            <tbody>
              {geography.map((geo, i) => (
                <tr key={i}>
                  <td>
                    <div className="admin-country-cell">
                      <span className="admin-flag">{getFlagEmoji(geo.country)}</span>
                      <strong>{geo.country_name || geo.country}</strong>
                    </div>
                  </td>
                  <td>{geo.region || '—'}</td>
                  <td>{geo.city || '—'}</td>
                  <td>{(geo.visitors || 0).toLocaleString()}</td>
                  <td>{(geo.sessions || 0).toLocaleString()}</td>
                  <td>{(geo.page_views || 0).toLocaleString()}</td>
                  <td>{geo.sessions > 0 ? (geo.page_views / geo.sessions).toFixed(1) : 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function getFlagEmoji(countryCode) {
  if (!countryCode) return '🌍';
  const codePoints = countryCode.toUpperCase().split('').map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

export default AdminAnalyticsGeography;