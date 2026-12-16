"use client";

import { useState, useEffect } from "react";
import { Save, AlertTriangle, Trash2, Shield, Clock, Database, Zap, Eye, CheckCircle, XCircle, Save as SaveIcon } from "lucide-react";
import { AdminModal } from "./ui";

export default function AdminAnalyticsSettings({ settings, onSave, saving }) {
  const [form, setForm] = useState({
    heartbeat_interval_seconds: 30,
    active_threshold_seconds: 60,
    offline_threshold_seconds: 300,
    session_timeout_minutes: 30,
    max_events_per_batch: 10,
    enable_geolocation: true,
    data_retention_days: 365,
    track_local_storage: true,
    respect_dnt: true
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteType, setDeleteType] = useState('');

  useEffect(() => {
    if (settings) {
      setForm({
        heartbeat_interval_seconds: parseInt(settings.heartbeat_interval_seconds) || 30,
        active_threshold_seconds: parseInt(settings.active_threshold_seconds) || 60,
        offline_threshold_seconds: parseInt(settings.offline_threshold_seconds) || 300,
        session_timeout_minutes: parseInt(settings.session_timeout_minutes) || 30,
        max_events_per_batch: parseInt(settings.max_events_per_batch) || 10,
        enable_geolocation: settings.enable_geolocation === '1',
        data_retention_days: parseInt(settings.data_retention_days) || 365,
        track_local_storage: settings.track_local_storage === '1',
        respect_dnt: settings.respect_dnt === '1'
      });
    }
  }, [settings]);

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {};
    for (const [key, value] of Object.entries(form)) {
      payload[key] = typeof value === 'boolean' ? (value ? '1' : '0') : String(value);
    }
    onSave(payload);
  };

  const handleDelete = () => {
    if (deleteType === 'all') {
      alert('Delete all analytics data - implement API call');
    } else if (deleteType === 'old') {
      alert('Cleanup old data - implement API call');
    }
    setShowDeleteModal(false);
  };

  return (
    <div className="admin-analytics-settings">
      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            <Database size={14} />
            Analytics Settings
          </span>
          <h1>Analytics Configuration</h1>
          <p>Configure how visitor tracking works on your website.</p>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="admin-settings-form">
        <section className="admin-settings-section">
          <header className="admin-settings-header">
            <div className="admin-settings-header-icon accent-blue">
              <Zap size={18} />
            </div>
            <div>
              <h2>Tracking Behavior</h2>
              <p>Configure how the tracker collects and sends data</p>
            </div>
          </header>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="heartbeat_interval_seconds">Heartbeat Interval (seconds)</label>
              <input
                type="number"
                id="heartbeat_interval_seconds"
                name="heartbeat_interval_seconds"
                value={form.heartbeat_interval_seconds}
                onChange={(e) => handleChange('heartbeat_interval_seconds', parseInt(e.target.value) || 30)}
                min="10"
                max="300"
                step="5"
              />
              <small>How often to send heartbeat updates (default: 30s)</small>
            </div>

            <div className="admin-field">
              <label htmlFor="active_threshold_seconds">Active Threshold (seconds)</label>
              <input
                type="number"
                id="active_threshold_seconds"
                name="active_threshold_seconds"
                value={form.active_threshold_seconds}
                onChange={(e) => handleChange('active_threshold_seconds', parseInt(e.target.value) || 60)}
                min="10"
                max="300"
                step="5"
              />
              <small>Time after which visitor is considered active (default: 60s)</small>
            </div>

            <div className="admin-field">
              <label htmlFor="offline_threshold_seconds">Offline Threshold (seconds)</label>
              <input
                type="number"
                id="offline_threshold_seconds"
                name="offline_threshold_seconds"
                value={form.offline_threshold_seconds}
                onChange={(e) => handleChange('offline_threshold_seconds', parseInt(e.target.value) || 300)}
                min="60"
                max="3600"
                step="30"
              />
              <small>Time after which visitor is marked offline (default: 300s/5min)</small>
            </div>

            <div className="admin-field">
              <label htmlFor="session_timeout_minutes">Session Timeout (minutes)</label>
              <input
                type="number"
                id="session_timeout_minutes"
                name="session_timeout_minutes"
                value={form.session_timeout_minutes}
                onChange={(e) => handleChange('session_timeout_minutes', parseInt(e.target.value) || 30)}
                min="5"
                max="1440"
                step="5"
              />
              <small>Session expires after this many minutes of inactivity (default: 30min)</small>
            </div>

            <div className="admin-field">
              <label htmlFor="max_events_per_batch">Max Events Per Batch</label>
              <input
                type="number"
                id="max_events_per_batch"
                name="max_events_per_batch"
                value={form.max_events_per_batch}
                onChange={(e) => handleChange('max_events_per_batch', parseInt(e.target.value) || 10)}
                min="1"
                max="50"
              />
              <small>Maximum events to batch before sending (default: 10)</small>
            </div>
          </div>
        </section>

        <section className="admin-settings-section">
          <header className="admin-settings-header">
            <div className="admin-settings-header-icon accent-violet">
              <Shield size={18} />
            </div>
            <div>
              <h2>Privacy & Compliance</h2>
              <p>Configure privacy settings and data handling</p>
            </div>
          </header>

          <div className="admin-form-grid">
            <div className="admin-field admin-field-checkbox">
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  name="enable_geolocation"
                  checked={form.enable_geolocation}
                  onChange={(e) => handleChange('enable_geolocation', e.target.checked)}
                />
                <span className="admin-checkbox-custom" />
                <span>Enable IP-based geolocation</span>
              </label>
              <small>Use IP address to determine visitor country (anonymized)</small>
            </div>

            <div className="admin-field admin-field-checkbox">
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  name="track_local_storage"
                  checked={form.track_local_storage}
                  onChange={(e) => handleChange('track_local_storage', e.target.checked)}
                />
                <span className="admin-checkbox-custom" />
                <span>Use localStorage for visitor identity</span>
              </label>
              <small>Store anonymous visitor ID in localStorage for returning visitor detection</small>
            </div>

            <div className="admin-field admin-field-checkbox">
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  name="respect_dnt"
                  checked={form.respect_dnt}
                  onChange={(e) => handleChange('respect_dnt', e.target.checked)}
                />
                <span className="admin-checkbox-custom" />
                <span>Respect Do Not Track (DNT) header</span>
              </label>
              <small>Disable tracking for visitors who have DNT enabled in their browser</small>
            </div>
          </div>
        </section>

        <section className="admin-settings-section">
          <header className="admin-settings-header">
            <div className="admin-settings-header-icon accent-amber">
              <Clock size={18} />
            </div>
            <div>
              <h2>Data Retention</h2>
              <p>Configure how long analytics data is kept</p>
            </div>
          </header>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="data_retention_days">Data Retention (days)</label>
              <input
                type="number"
                id="data_retention_days"
                name="data_retention_days"
                value={form.data_retention_days}
                onChange={(e) => handleChange('data_retention_days', parseInt(e.target.value) || 365)}
                min="30"
                max="2555"
                step="30"
              />
              <small>Automatically delete analytics data older than this (default: 365 days)</small>
            </div>
          </div>
        </section>

        <section className="admin-settings-section">
          <header className="admin-settings-header">
            <div className="admin-settings-header-icon accent-red">
              <Trash2 size={18} />
            </div>
            <div>
              <h2>Danger Zone</h2>
              <p>Irreversible actions that delete analytics data</p>
            </div>
          </header>

          <div className="admin-danger-zone">
            <div className="admin-danger-item">
              <div>
                <strong>Delete All Analytics Data</strong>
                <p>Permanently remove all visitor data, sessions, events, and aggregations. This cannot be undone.</p>
              </div>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={() => { setDeleteType('all'); setShowDeleteModal(true); }}
              >
                <Trash2 size={15} />
                Delete All Data
              </button>
            </div>

            <div className="admin-danger-item">
              <div>
                <strong>Cleanup Old Data</strong>
                <p>Remove analytics data older than the configured retention period. This runs automatically but can be triggered manually.</p>
              </div>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={() => { setDeleteType('old'); setShowDeleteModal(true); }}
              >
                <Trash2 size={15} />
                Cleanup Now
              </button>
            </div>
          </div>
        </section>

        <div className="admin-settings-actions">
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setForm({
            heartbeat_interval_seconds: 30,
            active_threshold_seconds: 60,
            offline_threshold_seconds: 300,
            session_timeout_minutes: 30,
            max_events_per_batch: 10,
            enable_geolocation: true,
            data_retention_days: 365,
            track_local_storage: true,
            respect_dnt: true
          })}>
            Reset to Defaults
          </button>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            {saving ? (
              <>
                <Save size={15} className="admin-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={15} />
                Save Settings
              </>
            )}
          </button>
        </div>
      </form>

      {showDeleteModal && (
        <AdminModal
          title="Confirm Deletion"
          subtitle={deleteType === 'all' ? 'This will permanently delete ALL analytics data. This action cannot be undone.' : 'This will remove analytics data older than the retention period.'}
          onClose={() => setShowDeleteModal(false)}
          busy={saving}
          footer={
            <>
              <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={handleDelete}
              >
                <Trash2 size={15} />
                {deleteType === 'all' ? 'Delete All Data' : 'Cleanup Old Data'}
              </button>
            </>
          }
        >
          <div className="admin-delete-confirm">
            <div className="admin-delete-icon">
              <AlertTriangle size={32} />
            </div>
            <h3>{deleteType === 'all' ? 'Delete All Analytics Data?' : 'Cleanup Old Data?'}</h3>
            <p>
              {deleteType === 'all'
                ? 'This will permanently remove ALL visitor data, sessions, events, page views, and aggregations. There is no way to recover this data.'
                : 'This will remove analytics data older than the configured retention period. Recent data will be preserved.'}
            </p>
            <div className="admin-delete-warning">
              <XCircle size={16} />
              <span>This action is irreversible. Please type "DELETE" to confirm.</span>
            </div>
            <input
              type="text"
              placeholder="Type DELETE to confirm"
              className="admin-delete-input"
              onChange={(e) => {
                if (e.target.value === 'DELETE') {
                  // Enable confirm button
                }
              }}
            />
          </div>
        </AdminModal>
      )}
    </div>
  );
}

export default AdminAnalyticsSettings;