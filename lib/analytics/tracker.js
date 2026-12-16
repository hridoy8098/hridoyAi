/**
 * Client-side Analytics Tracker
 * Lightweight, privacy-conscious visitor tracking
 */

class AnalyticsTracker {
  constructor(options = {}) {
    this.apiEndpoint = options.apiEndpoint || '/api/analytics/track';
    this.heartbeatEndpoint = options.heartbeatEndpoint || '/api/analytics/heartbeat';
    this.sessionToken = null;
    this.visitorId = null;
    this.pageViewId = null;
    this.currentPageUrl = window.location.href;
    this.currentPageTitle = document.title;
    this.currentPagePath = window.location.pathname;
    this.enterTime = Date.now();
    this.lastActivity = Date.now();
    this.isActive = true;
    this.heartbeatInterval = null;
    this.eventQueue = [];
    this.maxBatchSize = options.maxBatchSize || 10;
    this.batchFlushInterval = null;
    this.heartbeatIntervalMs = options.heartbeatIntervalMs || 30000;
    this.trackLocalStorage = options.trackLocalStorage !== false;
    this.respectDNT = options.respectDNT !== false;
    this.isPageVisible = !document.hidden;
    this.scrollDepth = 0;
    this.maxScrollDepth = 0;
    this.hasScrolled = false;

    this.init();
  }

  init() {
    // Check Do Not Track
    if (this.respectDNT && (navigator.doNotTrack === '1' || window.doNotTrack === '1')) {
      console.log('[Analytics] Do Not Track enabled, disabling tracking');
      return;
    }

    this.loadIdentity();
    this.detectDevice();
    this.bindEvents();
    this.startHeartbeat();
    this.startBatchFlush();
    this.trackPageView();
  }

  loadIdentity() {
    if (!this.trackLocalStorage) return;

    try {
      // Load or create visitor ID
      let visitorId = localStorage.getItem('analytics_visitor_id');
      if (!visitorId) {
        visitorId = this.generateUUID();
        localStorage.setItem('analytics_visitor_id', visitorId);
        localStorage.setItem('analytics_visitor_created', Date.now().toString());
      }
      this.visitorId = visitorId;

      // Load or create session token
      let sessionToken = sessionStorage.getItem('analytics_session_token');
      if (!sessionToken) {
        sessionToken = this.generateUUID();
        sessionStorage.setItem('analytics_session_token', sessionToken);
        sessionStorage.setItem('analytics_session_start', Date.now().toString());
      }
      this.sessionToken = sessionToken;
    } catch (e) {
      console.warn('[Analytics] localStorage/sessionStorage unavailable, using ephemeral IDs');
      this.visitorId = this.generateUUID();
      this.sessionToken = this.generateUUID();
    }
  }

  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  detectDevice() {
    const ua = navigator.userAgent;
    let deviceType = 'desktop';
    if (/Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
      deviceType = /iPad|Tablet/i.test(ua) ? 'tablet' : 'mobile';
    }

    let browser = 'Unknown';
    let browserVersion = '';
    if (ua.includes('Edg/')) {
      browser = 'Edge';
      browserVersion = ua.split('Edg/')[1].split(' ')[0];
    } else if (ua.includes('Chrome/') && !ua.includes('Edg/')) {
      browser = 'Chrome';
      browserVersion = ua.split('Chrome/')[1].split(' ')[0];
    } else if (ua.includes('Firefox/')) {
      browser = 'Firefox';
      browserVersion = ua.split('Firefox/')[1].split(' ')[0];
    } else if (ua.includes('Safari/') && !ua.includes('Chrome/')) {
      browser = 'Safari';
      browserVersion = ua.split('Version/')[1]?.split(' ')[0] || '';
    } else if (ua.includes('MSIE') || ua.includes('Trident/')) {
      browser = 'Internet Explorer';
      browserVersion = ua.split('MSIE ')[1]?.split(';')[0] || ua.split('rv:')[1]?.split(')')[0];
    }

    let os = 'Unknown';
    if (ua.includes('Windows NT 10.0')) os = 'Windows 10';
    else if (ua.includes('Windows NT 6.3')) os = 'Windows 8.1';
    else if (ua.includes('Windows NT 6.2')) os = 'Windows 8';
    else if (ua.includes('Windows NT 6.1')) os = 'Windows 7';
    else if (ua.includes('Mac OS X')) os = 'macOS';
    else if (ua.includes('iPhone OS') || ua.includes('iPad OS')) os = 'iOS';
    else if (ua.includes('Android')) os = 'Android';
    else if (ua.includes('Linux')) os = 'Linux';

    this.deviceInfo = {
      device_type: deviceType,
      browser,
      browser_version: browserVersion,
      operating_system: os,
      screen_resolution: `${window.screen.width}x${window.screen.height}`,
      viewport_width: window.innerWidth,
      viewport_height: window.innerHeight
    };
  }

  getReferrer() {
    return document.referrer || '';
  }

  getUTMParams() {
    const params = new URLSearchParams(window.location.search);
    return {
      utm_source: params.get('utm_source') || null,
      utm_medium: params.get('utm_medium') || null,
      utm_campaign: params.get('utm_campaign') || null,
      utm_content: params.get('utm_content') || null,
      utm_term: params.get('utm_term') || null
    };
  }

  bindEvents() {
    // Page visibility
    document.addEventListener('visibilitychange', () => {
      this.isPageVisible = !document.hidden;
      this.lastActivity = Date.now();
      if (this.isPageVisible) {
        this.sendHeartbeat();
      }
    });

    // Activity tracking
    ['click', 'keydown', 'scroll', 'mousemove', 'touchstart'].forEach(event => {
      document.addEventListener(event, () => {
        this.lastActivity = Date.now();
        if (event === 'scroll' && !this.hasScrolled) {
          this.hasScrolled = true;
        }
      }, { passive: true });
    });

    // Scroll depth tracking
    let scrollTimeout;
    window.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const depth = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;
        if (depth > this.maxScrollDepth) {
          this.maxScrollDepth = Math.min(depth, 100);
        }
      }, 100);
    }, { passive: true });

    // Before unload - send final data
    window.addEventListener('beforeunload', () => {
      this.trackPageExit();
      this.flushEvents();
      this.sendHeartbeat(true);
    });

    // Page navigation (for SPA)
    let lastUrl = window.location.href;
    const checkUrlChange = () => {
      if (window.location.href !== lastUrl) {
        lastUrl = window.location.href;
        this.handlePageChange();
      }
    };
    setInterval(checkUrlChange, 500);

    // Listen for popstate (browser back/forward)
    window.addEventListener('popstate', () => this.handlePageChange());
  }

  handlePageChange() {
    this.trackPageExit();
    this.currentPageUrl = window.location.href;
    this.currentPageTitle = document.title;
    this.currentPagePath = window.location.pathname;
    this.enterTime = Date.now();
    this.maxScrollDepth = 0;
    this.hasScrolled = false;
    this.trackPageView();
  }

  async sendRequest(url, data, options = {}) {
    const defaultOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'same-origin',
      keepalive: options.keepalive || false,
    };

    try {
      const response = await fetch(url, {
        ...defaultOptions,
        ...options,
        body: JSON.stringify(data),
      });
      return response.ok;
    } catch (error) {
      console.warn('[Analytics] Request failed:', error.message);
      return false;
    }
  }

  async trackPageView() {
    const isEntry = !sessionStorage.getItem('analytics_has_visited');
    if (isEntry) {
      sessionStorage.setItem('analytics_has_visited', 'true');
    }

    const payload = {
      visitor_id: this.visitorId,
      session_token: this.sessionToken,
      page_url: this.currentPageUrl,
      page_title: this.currentPageTitle,
      referrer: this.getReferrer(),
      utm_params: this.getUTMParams(),
      device_info: this.deviceInfo,
      is_entry: isEntry,
      timestamp: new Date().toISOString()
    };

    const success = await this.sendRequest(this.apiEndpoint, {
      type: 'page_view',
      payload
    });

    if (success) {
      // Store page view ID for later reference
      try {
        const response = await fetch(this.apiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'get_page_view_id', session_token: this.sessionToken })
        });
        if (response.ok) {
          const data = await response.json();
          this.pageViewId = data.page_view_id;
        }
      } catch (e) {
        // Ignore
      }
    }
  }

  async trackPageExit() {
    if (!this.pageViewId) return;

    const duration = Math.round((Date.now() - this.enterTime) / 1000);
    const payload = {
      visitor_id: this.visitorId,
      session_token: this.sessionToken,
      page_view_id: this.pageViewId,
      duration_seconds: duration,
      scroll_depth: this.maxScrollDepth,
      timestamp: new Date().toISOString()
    };

    await this.sendRequest(this.apiEndpoint, {
      type: 'page_exit',
      payload
    }, { keepalive: true });
  }

  trackEvent(eventName, eventCategory, eventProperties = {}) {
    const payload = {
      visitor_id: this.visitorId,
      session_token: this.sessionToken,
      page_view_id: this.pageViewId,
      event_name: eventName,
      event_category: eventCategory,
      event_properties: eventProperties,
      page_url: this.currentPageUrl,
      timestamp: new Date().toISOString()
    };

    this.queueEvent({ type: 'event', payload });
  }

  queueEvent(event) {
    this.eventQueue.push(event);
    if (this.eventQueue.length >= this.maxBatchSize) {
      this.flushEvents();
    }
  }

  async flushEvents() {
    if (this.eventQueue.length === 0) return;

    const events = [...this.eventQueue];
    this.eventQueue = [];

    await this.sendRequest(this.apiEndpoint, {
      type: 'batch',
      events
    }, { keepalive: true });
  }

  startBatchFlush() {
    this.batchFlushInterval = setInterval(() => this.flushEvents(), 5000);
  }

  async sendHeartbeat(isFinal = false) {
    if (!this.isActive && !isFinal) return;

    const payload = {
      visitor_id: this.visitorId,
      session_token: this.sessionToken,
      page_view_id: this.pageViewId,
      page_url: this.currentPageUrl,
      scroll_depth: this.maxScrollDepth,
      is_final: isFinal,
      timestamp: new Date().toISOString()
    };

    await this.sendRequest(this.heartbeatEndpoint, payload, { keepalive: isFinal });
  }

  startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.isPageVisible) {
        this.sendHeartbeat();
      }
    }, this.heartbeatIntervalMs);

    // Initial heartbeat
    setTimeout(() => this.sendHeartbeat(), 1000);
  }

  destroy() {
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
    if (this.batchFlushInterval) clearInterval(this.batchFlushInterval);
    this.flushEvents();
    this.sendHeartbeat(true);
  }
}

// Auto-initialize if not disabled
if (typeof window !== 'undefined' && !window.__ANALYTICS_DISABLED__) {
  window.analytics = new AnalyticsTracker();
}

export { AnalyticsTracker };