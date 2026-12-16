"use client";

import { useState } from "react";
import { Smartphone, Monitor, Tablet, Chrome, Firefox, Safari, Edge, Windows, Apple, Android, Linux, BarChart3, Users, Activity, ArrowUpRight, ChevronRight } from "lucide-react";

export default function AdminAnalyticsDevices({ data, range, onRangeChange, onRefresh }) {
  const { devices, timeSeries } = data;
  const { byDevice, byBrowser, byOS } = devices;

  const stats = [
    { label: "Desktop", value: byDevice.find(d => d.device_type === 'desktop')?.visitors || 0, icon: Monitor, color: "blue" },
    { label: "Mobile", value: byDevice.find(d => d.device_type === 'mobile')?.visitors || 0, icon: Smartphone, color: "violet" },
    { label: "Tablet", value: byDevice.find(d => d.device_type === 'tablet')?.visitors || 0, icon: Tablet, color: "cyan" },
    { label: "Total Sessions", value: byDevice.reduce((sum, d) => sum + (d.sessions || 0), 0), icon: Activity, color: "amber" }
  ];

  const totalVisitors = byDevice.reduce((sum, d) => sum + (d.visitors || 0), 0);

  return (
    <div className="admin-analytics-devices">
      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            <BarChart3 size={14} />
            Device Analytics
          </span>
          <h1>Device Breakdown</h1>
          <p>Understand what devices your visitors use to browse your website.</p>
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

      <div className="admin-overview-grid">
        {/* Device Types */}
        <section className="admin-panel admin-span-2">
          <header className="admin-panel-head">
            <div>
              <h2>Device Types</h2>
              <p>Distribution of visitors by device category</p>
            </div>
          </header>
          <div className="admin-device-types">
            {byDevice.map((device, i) => (
              <div key={i} className="admin-device-type-card">
                <div className="admin-device-icon-large accent-{[ 'blue', 'violet', 'cyan' ][i]}">
                  {device.device_type === 'mobile' && <Smartphone size={32} />}
                  {device.device_type === 'tablet' && <Tablet size={32} />}
                  {device.device_type === 'desktop' && <Monitor size={32} />}
                </div>
                <div className="admin-device-info">
                  <strong>{device.device_type.charAt(0).toUpperCase() + device.device_type.slice(1)}</strong>
                  <span className="admin-device-percent">
                    {totalVisitors > 0 ? ((device.visitors / totalVisitors) * 100).toFixed(1) : 0}%
                  </span>
                </div>
                <div className="admin-device-stats">
                  <div><strong>{device.visitors?.toLocaleString() || 0}</strong> visitors</div>
                  <div><strong>{device.sessions?.toLocaleString() || 0}</strong> sessions</div>
                  <div><strong>{device.page_views?.toLocaleString() || 0}</strong> views</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Browsers */}
        <section className="admin-panel admin-span-2">
          <header className="admin-panel-head">
            <div>
              <h2>Browsers</h2>
              <p>Browser distribution among visitors</p>
            </div>
          </header>
          <div className="admin-browser-list">
            {byBrowser.map((browser, i) => (
              <div key={i} className="admin-browser-row">
                <div className="admin-browser-info">
                  <span className="admin-browser-icon">
                    {getBrowserIcon(browser.browser)}
                  </span>
                  <div>
                    <strong>{browser.browser}</strong>
                    <small>{browser.visitors?.toLocaleString() || 0} visitors</small>
                  </div>
                </div>
                <span className="admin-browser-percent">
                  {totalVisitors > 0 ? ((browser.visitors / totalVisitors) * 100).toFixed(1) : 0}%
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Operating Systems */}
        <section className="admin-panel admin-span-2">
          <header className="admin-panel-head">
            <div>
              <h2>Operating Systems</h2>
              <p>OS distribution among visitors</p>
            </div>
          </header>
          <div className="admin-os-list">
            {byOS.map((os, i) => (
              <div key={i} className="admin-os-row">
                <div className="admin-os-info">
                  <span className="admin-os-icon">
                    {getOSIcon(os.operating_system)}
                  </span>
                  <div>
                    <strong>{os.operating_system}</strong>
                    <small>{os.visitors?.toLocaleString() || 0} visitors</small>
                  </div>
                </div>
                <span className="admin-os-percent">
                  {totalVisitors > 0 ? ((os.visitors / totalVisitors) * 100).toFixed(1) : 0}%
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function getBrowserIcon(browser) {
  const icons = {
    Chrome: <Chrome size={18} />,
    Firefox: <Firefox size={18} />,
    Safari: <Safari size={18} />,
    Edge: <Edge size={18} />,
    'Internet Explorer': <Monitor size={18} />
  };
  return icons[browser] || <Monitor size={18} />;
}

function getOSIcon(os) {
  const icons = {
    'Windows 10': <Windows size={18} />,
    'Windows 8.1': <Windows size={18} />,
    'Windows 8': <Windows size={18} />,
    'Windows 7': <Windows size={18} />,
    'macOS': <Apple size={18} />,
    'iOS': <Apple size={18} />,
    'Android': <Android size={18} />,
    'Linux': <Linux size={18} />
  };
  return icons[os] || <Monitor size={18} />;
}

export default AdminAnalyticsDevices;