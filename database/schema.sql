-- Hridoy AI admin database schema (MySQL / MariaDB)
CREATE TABLE IF NOT EXISTS admin_users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL DEFAULT 'Administrator',
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  avatar VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_admin_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS projects (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(190) NOT NULL,
  category VARCHAR(120) NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  stack VARCHAR(255) NOT NULL DEFAULT '',
  badge VARCHAR(60) DEFAULT NULL,
  image VARCHAR(255) DEFAULT NULL,
  href VARCHAR(255) DEFAULT NULL,
  featured TINYINT(1) NOT NULL DEFAULT 1,
  published TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS services (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  tag VARCHAR(80) NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  icon VARCHAR(60) NOT NULL DEFAULT 'code',
  published TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS skills (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  group_name VARCHAR(80) NOT NULL DEFAULT 'Frontend',
  value TINYINT UNSIGNED NOT NULL DEFAULT 80,
  published TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(190) NOT NULL,
  subject VARCHAR(190) NOT NULL DEFAULT 'Portfolio inquiry',
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_messages_created (created_at),
  KEY idx_messages_unread (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS settings (
  setting_key VARCHAR(80) NOT NULL,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- ANALYTICS TABLES
-- =============================================================================

-- Visitors table: stores unique visitor identities
CREATE TABLE IF NOT EXISTS analytics_visitors (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  anonymous_id CHAR(36) NOT NULL,
  first_seen_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_returning TINYINT(1) NOT NULL DEFAULT 0,
  country VARCHAR(2) DEFAULT NULL,
  country_name VARCHAR(100) DEFAULT NULL,
  region VARCHAR(100) DEFAULT NULL,
  city VARCHAR(100) DEFAULT NULL,
  ip_hash CHAR(64) DEFAULT NULL,
  UNIQUE KEY uniq_anonymous_id (anonymous_id),
  KEY idx_first_seen (first_seen_at),
  KEY idx_last_seen (last_seen_at),
  KEY idx_country (country)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Visitor sessions table
CREATE TABLE IF NOT EXISTS analytics_sessions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  visitor_id BIGINT UNSIGNED NOT NULL,
  session_token CHAR(36) NOT NULL,
  started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ended_at TIMESTAMP NULL DEFAULT NULL,
  last_activity_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  landing_page VARCHAR(500) NOT NULL,
  exit_page VARCHAR(500) DEFAULT NULL,
  referrer VARCHAR(500) DEFAULT NULL,
  utm_source VARCHAR(100) DEFAULT NULL,
  utm_medium VARCHAR(100) DEFAULT NULL,
  utm_campaign VARCHAR(100) DEFAULT NULL,
  utm_content VARCHAR(100) DEFAULT NULL,
  utm_term VARCHAR(100) DEFAULT NULL,
  device_type ENUM('desktop', 'mobile', 'tablet') NOT NULL DEFAULT 'desktop',
  browser VARCHAR(100) DEFAULT NULL,
  browser_version VARCHAR(50) DEFAULT NULL,
  operating_system VARCHAR(100) DEFAULT NULL,
  screen_resolution VARCHAR(20) DEFAULT NULL,
  viewport_width INT UNSIGNED DEFAULT NULL,
  viewport_height INT UNSIGNED DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (visitor_id) REFERENCES analytics_visitors(id) ON DELETE CASCADE,
  UNIQUE KEY uniq_session_token (session_token),
  KEY idx_visitor_id (visitor_id),
  KEY idx_started_at (started_at),
  KEY idx_last_activity (last_activity_at),
  KEY idx_is_active (is_active),
  KEY idx_device_type (device_type),
  KEY idx_utm_source (utm_source)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Page views table
CREATE TABLE IF NOT EXISTS analytics_page_views (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  visitor_id BIGINT UNSIGNED NOT NULL,
  session_id BIGINT UNSIGNED NOT NULL,
  page_url VARCHAR(500) NOT NULL,
  page_title VARCHAR(255) DEFAULT NULL,
  page_path VARCHAR(500) GENERATED ALWAYS AS (SUBSTRING_INDEX(page_url, '?', 1)) STORED,
  referrer VARCHAR(500) DEFAULT NULL,
  entered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  exited_at TIMESTAMP NULL DEFAULT NULL,
  duration_seconds INT UNSIGNED DEFAULT NULL,
  scroll_depth TINYINT UNSIGNED DEFAULT NULL,
  is_entry TINYINT(1) NOT NULL DEFAULT 0,
  is_exit TINYINT(1) NOT NULL DEFAULT 0,
  FOREIGN KEY (visitor_id) REFERENCES analytics_visitors(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES analytics_sessions(id) ON DELETE CASCADE,
  KEY idx_visitor_id (visitor_id),
  KEY idx_session_id (session_id),
  KEY idx_page_path (page_path),
  KEY idx_entered_at (entered_at),
  KEY idx_is_entry (is_entry),
  KEY idx_is_exit (is_exit)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Analytics events table
CREATE TABLE IF NOT EXISTS analytics_events (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  visitor_id BIGINT UNSIGNED NOT NULL,
  session_id BIGINT UNSIGNED NOT NULL,
  page_view_id BIGINT UNSIGNED DEFAULT NULL,
  event_name VARCHAR(100) NOT NULL,
  event_category VARCHAR(50) NOT NULL,
  event_properties JSON DEFAULT NULL,
  page_url VARCHAR(500) NOT NULL,
  page_path VARCHAR(500) GENERATED ALWAYS AS (SUBSTRING_INDEX(page_url, '?', 1)) STORED,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (visitor_id) REFERENCES analytics_visitors(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES analytics_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (page_view_id) REFERENCES analytics_page_views(id) ON DELETE SET NULL,
  KEY idx_visitor_id (visitor_id),
  KEY idx_session_id (session_id),
  KEY idx_event_name (event_name),
  KEY idx_event_category (event_category),
  KEY idx_page_path (page_path),
  KEY idx_created_at (created_at),
  KEY idx_event_category_name (event_category, event_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Daily aggregated analytics
CREATE TABLE IF NOT EXISTS analytics_daily (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  unique_visitors INT UNSIGNED NOT NULL DEFAULT 0,
  new_visitors INT UNSIGNED NOT NULL DEFAULT 0,
  returning_visitors INT UNSIGNED NOT NULL DEFAULT 0,
  sessions INT UNSIGNED NOT NULL DEFAULT 0,
  page_views INT UNSIGNED NOT NULL DEFAULT 0,
  avg_session_duration_seconds DECIMAL(10,2) DEFAULT NULL,
  pages_per_session DECIMAL(10,2) DEFAULT NULL,
  bounce_rate DECIMAL(5,2) DEFAULT NULL,
  conversions INT UNSIGNED NOT NULL DEFAULT 0,
  contact_form_submissions INT UNSIGNED NOT NULL DEFAULT 0,
  contact_button_clicks INT UNSIGNED NOT NULL DEFAULT 0,
  resume_downloads INT UNSIGNED NOT NULL DEFAULT 0,
  project_demo_clicks INT UNSIGNED NOT NULL DEFAULT 0,
  hire_me_clicks INT UNSIGNED NOT NULL DEFAULT 0,
  whatsapp_clicks INT UNSIGNED NOT NULL DEFAULT 0,
  email_clicks INT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_date (date),
  KEY idx_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Traffic sources daily aggregation
CREATE TABLE IF NOT EXISTS analytics_traffic_sources (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  source VARCHAR(100) NOT NULL,
  medium VARCHAR(100) DEFAULT NULL,
  campaign VARCHAR(100) DEFAULT NULL,
  visitors INT UNSIGNED NOT NULL DEFAULT 0,
  sessions INT UNSIGNED NOT NULL DEFAULT 0,
  page_views INT UNSIGNED NOT NULL DEFAULT 0,
  conversions INT UNSIGNED NOT NULL DEFAULT 0,
  UNIQUE KEY uniq_date_source_medium_campaign (date, source, medium, campaign),
  KEY idx_date (date),
  KEY idx_source (source)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Device analytics daily
CREATE TABLE IF NOT EXISTS analytics_devices (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  device_type ENUM('desktop', 'mobile', 'tablet') NOT NULL,
  browser VARCHAR(100) DEFAULT NULL,
  operating_system VARCHAR(100) DEFAULT NULL,
  visitors INT UNSIGNED NOT NULL DEFAULT 0,
  sessions INT UNSIGNED NOT NULL DEFAULT 0,
  page_views INT UNSIGNED NOT NULL DEFAULT 0,
  UNIQUE KEY uniq_date_device_browser_os (date, device_type, browser, operating_system),
  KEY idx_date (date),
  KEY idx_device_type (device_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Geographic analytics daily
CREATE TABLE IF NOT EXISTS analytics_geography (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  country CHAR(2) NOT NULL,
  country_name VARCHAR(100) DEFAULT NULL,
  region VARCHAR(100) DEFAULT NULL,
  city VARCHAR(100) DEFAULT NULL,
  visitors INT UNSIGNED NOT NULL DEFAULT 0,
  sessions INT UNSIGNED NOT NULL DEFAULT 0,
  page_views INT UNSIGNED NOT NULL DEFAULT 0,
  UNIQUE KEY uniq_date_country_region_city (date, country, region, city),
  KEY idx_date (date),
  KEY idx_country (country)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Page analytics daily
CREATE TABLE IF NOT EXISTS analytics_pages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  page_path VARCHAR(500) NOT NULL,
  page_title VARCHAR(255) DEFAULT NULL,
  views INT UNSIGNED NOT NULL DEFAULT 0,
  unique_visitors INT UNSIGNED NOT NULL DEFAULT 0,
  entries INT UNSIGNED NOT NULL DEFAULT 0,
  exits INT UNSIGNED NOT NULL DEFAULT 0,
  avg_time_on_page_seconds DECIMAL(10,2) DEFAULT NULL,
  bounce_rate DECIMAL(5,2) DEFAULT NULL,
  UNIQUE KEY uniq_date_page_path (date, page_path),
  KEY idx_date (date),
  KEY idx_page_path (page_path)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Event analytics daily
CREATE TABLE IF NOT EXISTS analytics_events_daily (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  event_name VARCHAR(100) NOT NULL,
  event_category VARCHAR(50) NOT NULL,
  count INT UNSIGNED NOT NULL DEFAULT 0,
  unique_visitors INT UNSIGNED NOT NULL DEFAULT 0,
  UNIQUE KEY uniq_date_event (date, event_name),
  KEY idx_date (date),
  KEY idx_event_category (event_category),
  KEY idx_event_name (event_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Analytics settings
CREATE TABLE IF NOT EXISTS analytics_settings (
  setting_key VARCHAR(80) NOT NULL PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default analytics settings
INSERT IGNORE INTO analytics_settings (setting_key, setting_value) VALUES
('heartbeat_interval_seconds', '30'),
('active_threshold_seconds', '60'),
('offline_threshold_seconds', '300'),
('session_timeout_minutes', '30'),
('max_events_per_batch', '10'),
('enable_geolocation', '1'),
('data_retention_days', '365'),
('track_local_storage', '1'),
('respect_dnt', '1');