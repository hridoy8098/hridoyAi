/**
 * Hridoy AI Analytics Tracker
 * Lightweight, privacy-conscious visitor tracking
 * Version: 1.0.0
 */

(function() {
  'use strict';

  // Skip tracking on admin pages
  if (window.location.pathname.startsWith('/admin/')) {
    console.log('[Analytics] Admin page detected, skipping tracking');
    return;
  }

  // Configuration
  const CONFIG = {
    apiEndpoint: '/api/analytics/track',
    heartbeatEndpoint: '/api/analytics/heartbeat',
    heartbeatInterval: 30000, // 30 seconds
    activeThreshold: 60000, // 60 seconds
    offlineThreshold: 300000, // 5 minutes
    maxBatchSize: 10,
    batchFlushInterval: 5000,
    trackLocalStorage: true,
    respectDNT: true
  };

  // State
  let sessionToken = null;
  let visitorId = null;
  let pageViewId = null;
  let currentPageUrl = window.location.href;
  let currentPageTitle = document.title;
  let currentPagePath = window.location.pathname;
  let enterTime = Date.now();
  let lastActivity = Date.now();
  let isActive = true;
  let heartbeatInterval = null;
  let eventQueue = [];
  let batchFlushInterval = null;
  let isPageVisible = !document.hidden;
  let scrollDepth = 0;
  let maxScrollDepth = 0;
  let hasScrolled = false;

  // Utility functions
  function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function loadIdentity() {
    if (!CONFIG.trackLocalStorage) return;

    try {
      // Load or create visitor ID
      let vid = localStorage.getItem('analytics_visitor_id');
      if (!vid) {
        vid = generateUUID();
        localStorage.setItem('analytics_visitor_id', vid);
        localStorage.setItem('analytics_visitor_created', Date.now().toString());
      }
      visitorId = vid;

      // Load or create session token
      let st = sessionStorage.getItem('analytics_session_token');
      if (!st) {
        st = generateUUID();
        sessionStorage.setItem('analytics_session_token', st);
        sessionStorage.setItem('analytics_session_start', Date.now().toString());
      }
      sessionToken = st;
    } catch (e) {
      console.warn('[Analytics] localStorage/sessionStorage unavailable, using ephemeral IDs');
      visitorId = generateUUID();
      sessionToken = generateUUID();
    }
  }

  function detectDevice() {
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

    return {
      device_type: deviceType,
      browser,
      browser_version: browserVersion,
      operating_system: os,
      screen_resolution: window.screen.width + 'x' + window.screen.height,
      viewport_width: window.innerWidth,
      viewport_height: window.innerHeight
    };
  }

  function getReferrer() {
    return document.referrer || '';
  }

  function getUTMParams() {
    const params = new URLSearchParams(window.location.search);
    return {
      utm_source: params.get('utm_source') || null,
      utm_medium: params.get('utm_medium') || null,
      utm_campaign: params.get('utm_campaign') || null,
      utm_content: params.get('utm_content') || null,
      utm_term: params.get('utm_term') || null
    };
  }

  // Check Do Not Track
  if (CONFIG.respectDNT && (navigator.doNotTrack === '1' || window.doNotTrack === '1')) {
    console.log('[Analytics] Do Not Track enabled, disabling tracking');
    return;
  }

  // Initialize
  loadIdentity();
  const deviceInfo = detectDevice();

  // Send request helper
  async function sendRequest(url, data, options = {}) {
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

  async function trackPageView() {
    const isEntry = !sessionStorage.getItem('analytics_has_visited');
    if (isEntry) {
      sessionStorage.setItem('analytics_has_visited', 'true');
    }

    const payload = {
      visitor_id: visitorId,
      session_token: sessionToken,
      page_url: currentPageUrl,
      page_title: currentPageTitle,
      referrer: getReferrer(),
      utm_params: getUTMParams(),
      device_info: deviceInfo,
      is_entry: isEntry,
      timestamp: new Date().toISOString()
    };

    const success = await sendRequest(CONFIG.apiEndpoint, {
      type: 'page_view',
      payload
    });

    if (success) {
      try {
        const response = await fetch(CONFIG.apiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'get_page_view_id', session_token: sessionToken })
        });
        if (response.ok) {
          const data = await response.json();
          pageViewId = data.page_view_id;
        }
      } catch (e) {
        // Ignore
      }
    }
  }

  async function trackPageExit() {
    if (!pageViewId) return;

    const duration = Math.round((Date.now() - enterTime) / 1000);
    const payload = {
      visitor_id: visitorId,
      session_token: sessionToken,
      page_view_id: pageViewId,
      duration_seconds: duration,
      scroll_depth: maxScrollDepth,
      timestamp: new Date().toISOString()
    };

    await sendRequest(CONFIG.apiEndpoint, {
      type: 'page_exit',
      payload
    }, { keepalive: true });
  }

  function trackEvent(eventName, eventCategory, eventProperties = {}) {
    const payload = {
      visitor_id: visitorId,
      session_token: sessionToken,
      page_view_id: pageViewId,
      event_name: eventName,
      event_category: eventCategory,
      event_properties: eventProperties,
      page_url: currentPageUrl,
      timestamp: new Date().toISOString()
    };

    queueEvent({ type: 'event', payload });
  }

  function queueEvent(event) {
    eventQueue.push(event);
    if (eventQueue.length >= CONFIG.maxBatchSize) {
      flushEvents();
    }
  }

  async function flushEvents() {
    if (eventQueue.length === 0) return;

    const events = [...eventQueue];
    eventQueue = [];

    await sendRequest(CONFIG.apiEndpoint, {
      type: 'batch',
      events
    }, { keepalive: true });
  }

  function startBatchFlush() {
    batchFlushInterval = setInterval(flushEvents, CONFIG.batchFlushInterval);
  }

  async function sendHeartbeat(isFinal = false) {
    if (!isActive && !isFinal) return;

    const payload = {
      visitor_id: visitorId,
      session_token: sessionToken,
      page_view_id: pageViewId,
      page_url: currentPageUrl,
      scroll_depth: maxScrollDepth,
      is_final: isFinal,
      timestamp: new Date().toISOString()
    };

    await sendRequest(CONFIG.heartbeatEndpoint, payload, { keepalive: isFinal });
  }

  function startHeartbeat() {
    heartbeatInterval = setInterval(function() {
      if (isPageVisible) {
        sendHeartbeat();
      }
    }, CONFIG.heartbeatInterval);

    // Initial heartbeat
    setTimeout(sendHeartbeat, 1000);
  }

  // Bind events
  function bindEvents() {
    // Page visibility
    document.addEventListener('visibilitychange', function() {
      isPageVisible = !document.hidden;
      lastActivity = Date.now();
      if (isPageVisible) {
        sendHeartbeat();
      }
    });

    // Activity tracking
    ['click', 'keydown', 'scroll', 'mousemove', 'touchstart'].forEach(function(event) {
      document.addEventListener(event, function() {
        lastActivity = Date.now();
        if (event === 'scroll' && !hasScrolled) {
          hasScrolled = true;
        }
      }, { passive: true });
    });

    // Scroll depth tracking
    let scrollTimeout;
    window.addEventListener('scroll', function() {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(function() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const depth = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;
        if (depth > maxScrollDepth) {
          maxScrollDepth = Math.min(depth, 100);
        }
      }, 100);
    }, { passive: true });

    // Before unload - send final data
    window.addEventListener('beforeunload', function() {
      trackPageExit();
      flushEvents();
      sendHeartbeat(true);
    });

    // Page navigation (for SPA)
    let lastUrl = window.location.href;
    const checkUrlChange = function() {
      if (window.location.href !== lastUrl) {
        lastUrl = window.location.href;
        handlePageChange();
      }
    };
    setInterval(checkUrlChange, 500);

    // Listen for popstate (browser back/forward)
    window.addEventListener('popstate', handlePageChange);
  }

  function handlePageChange() {
    trackPageExit();
    currentPageUrl = window.location.href;
    currentPageTitle = document.title;
    currentPagePath = window.location.pathname;
    enterTime = Date.now();
    maxScrollDepth = 0;
    hasScrolled = false;
    trackPageView();
  }

  // Auto-track common events
  function autoTrackEvents() {
    // Track external link clicks
    document.addEventListener('click', function(e) {
      const link = e.target.closest('a[href^="http"]');
      if (link && !link.href.includes(window.location.origin)) {
        trackEvent('external_link_clicked', 'navigation', {
          url: link.href,
          text: link.innerText || link.textContent
        });
      }
    });

    // Track download links
    document.addEventListener('click', function(e) {
      const link = e.target.closest('a[download], a[href$=".pdf"], a[href$=".doc"], a[href$=".docx"], a[href$=".zip"]');
      if (link) {
        trackEvent('file_downloaded', 'engagement', {
          url: link.href,
          filename: link.getAttribute('download') || link.href.split('/').pop()
        });
      }
    });

    // Track email links
    document.addEventListener('click', function(e) {
      const link = e.target.closest('a[href^="mailto:"]');
      if (link) {
        trackEvent('email_clicked', 'conversion', {
          email: link.href.replace('mailto:', '')
        });
      }
    });

    // Track tel links
    document.addEventListener('click', function(e) {
      const link = e.target.closest('a[href^="tel:"]');
      if (link) {
        trackEvent('phone_clicked', 'conversion', {
          phone: link.href.replace('tel:', '')
        });
      }
    });

    // Track WhatsApp links
    document.addEventListener('click', function(e) {
      const link = e.target.closest('a[href*="wa.me"], a[href*="whatsapp.com"]');
      if (link) {
        trackEvent('whatsapp_clicked', 'conversion', {
          url: link.href
        });
      }
    });
  }

  // Public API
  window.analytics = {
    trackEvent: trackEvent,
    trackPageView: trackPageView,
    getVisitorId: function() { return visitorId; },
    getSessionToken: function() { return sessionToken; },
    destroy: function() {
      if (heartbeatInterval) clearInterval(heartbeatInterval);
      if (batchFlushInterval) clearInterval(batchFlushInterval);
      flushEvents();
      sendHeartbeat(true);
    }
  };

  // Initialize
  bindEvents();
  autoTrackEvents();
  trackPageView();
  startBatchFlush();
  startHeartbeat();

  // Expose for debugging
  if (typeof window !== 'undefined') {
    window.__ANALYTICS__ = window.analytics;
  }
})();