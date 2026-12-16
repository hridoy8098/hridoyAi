"use client";

import { useState } from "react";
import { Target, TrendingUp, Download, Mail, MessageSquare, ExternalLink, BarChart3, Users, Activity, ArrowUpRight, Filter } from "lucide-react";

export default function AdminAnalyticsConversions({ data, range, onRangeChange, onRefresh }) {
  const { conversions, timeSeries } = data;
  const [chartMetric, setChartMetric] = useState('conversions');

  const stats = [
    { label: "Total Conversions", value: conversions.reduce((sum, c) => sum + (c.count || 0), 0), icon: Target, color: "red" },
    { label: "Avg Conversion Rate", value: `${(conversions.reduce((sum, c) => sum + (c.conversion_rate || 0), 0) / Math.max(conversions.length, 1)).toFixed(1)}%`, icon: TrendingUp, color: "amber" },
    { label: "Contact Forms", value: conversions.find(c => c.event_name === 'contact_form_submitted')?.count || 0, icon: Mail, color: "blue" },
    { label: "Resume Downloads", value: conversions.find(c => c.event_name === 'resume_downloaded')?.count || 0, icon: Download, color: "mint" }
  ];

  return (
    <div className="admin-analytics-conversions">
      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            <Target size={14} />
            Conversion Analytics
          </span>
          <h1>Conversion Tracking</h1>
          <p>Measure how visitors become leads and customers on your website.</p>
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
          { label: "Total Conversions", value: conversions.reduce((sum, c) => sum + (c.count || 0), 0), icon: Target, color: "red" },
          { label: "Avg Conversion Rate", value: `${(conversions.reduce((sum, c) => sum + (c.conversion_rate || 0), 0) / Math.max(conversions.length, 1)).toFixed(1)}%`, icon: TrendingUp, color: "amber" },
          { label: "Contact Forms", value: conversions.find(c => c.event_name === 'contact_form_submitted')?.count || 0, icon: Mail, color: "blue" },
          { label: "Resume Downloads", value: conversions.find(c => c.event_name === 'resume_downloaded')?.count || 0, icon: Download, color: "mint" }
        ].map((stat, i) => (
          <div key={stat.label} className={`admin-stat-card accent-${stat.color}`}>
            <div className="admin-stat-icon">
              <stat.icon size={22} />
            </div>
            <div>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          </div>
        ))}
      </div>

      <section className="admin-panel admin-span-2">
        <header className="admin-panel-head">
          <div>
            <h2>Conversion Funnel</h2>
            <p>Track visitors from first visit to conversion</p>
          </div>
        </header>
        <div className="admin-funnel">
          {[
            { label: 'Visitors', value: 100, color: 'blue' },
            { label: 'Page Views', value: 75, color: 'violet' },
            { label: 'Engagement', value: 45, color: 'cyan' },
            { label: 'Conversions', value: 12, color: 'amber' }
          ].map((step, i) => (
            <div key={i} className="admin-funnel-step">
              <div className="admin-funnel-bar" style={{ background: `var(--adm-${step.color})`, width: `${step.value}%` }}>
                <span>{step.label}</span>
                <span>{step.value}%</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-panel admin-span-2">
        <header className="admin-panel-head">
          <div>
            <h2>All Conversions</h2>
            <p>Detailed breakdown of every conversion type</p>
          </div>
        </header>
        <div className="admin-conversions-grid">
          {[
            { name: 'Contact Form Submitted', icon: Mail, color: 'blue', count: 0, rate: 0 },
            { name: 'Contact Button Clicked', icon: MessageSquare, color: 'violet', count: 0, rate: 0 },
            { name: 'Resume Downloaded', icon: Download, color: 'cyan', count: 0, rate: 0 },
            { name: 'Project Demo Clicked', icon: ExternalLink, color: 'amber', count: 0, rate: 0 },
            { name: 'Hire Me Clicked', icon: Target, color: 'mint', count: 0, rate: 0 },
            { name: 'WhatsApp Clicked', icon: MessageSquare, color: 'green', count: 0, rate: 0 },
            { name: 'Email Clicked', icon: Mail, color: 'red', count: 0, rate: 0 }
          ].map((conv, i) => {
            const realData = conversions.find(c => c.event_name === conv.name.toLowerCase().replace(/\s+/g, '_'));
            return (
              <div key={i} className="admin-conversion-card">
                <div className="admin-conversion-header">
                  <span className={`admin-conversion-icon accent-${conv.color}`}>
                    <conv.icon size={18} />
                  </span>
                  <div>
                    <strong>{conv.name}</strong>
                    <small>{realData?.count || 0} events · {realData?.unique_visitors || 0} visitors</small>
                  </div>
                </div>
                <div className="admin-conversion-rate">
                  <span className="admin-rate-value">{realData?.conversion_rate || 0}%</span>
                  <span className="admin-rate-label">Conversion Rate</span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="admin-panel admin-span-2">
        <header className="admin-panel-head">
          <div>
            <h2>Conversion Trend</h2>
            <p>Conversions over time</p>
          </div>
          <div className="admin-chart-controls">
            <select
              className="admin-select admin-select-sm"
              value="conversions"
              onChange={(e) => {}}
            >
              <option value="conversions">Conversions</option>
            </select>
          </div>
        </header>
        <div className="admin-chart-container" style={{ height: 200 }}>
          <div className="admin-simple-chart">
            {[10, 15, 12, 18, 22, 20, 25].map((val, i) => (
              <div
                key={i}
                className="admin-chart-bar"
                style={{ height: `${(val / 25) * 100}%`, background: 'var(--adm-amber)' }}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminAnalyticsConversions;