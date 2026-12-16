"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import RightRail from "@/components/RightRail";
import Composer from "@/components/Composer";
import BrandLogo from "@/components/BrandLogo";
import {
  Toast,
  SearchPalette,
  NotificationsPanel,
  ContactModal,
} from "@/components/Overlays";
import { Bell, Menu, Search } from "lucide-react";
import { DashboardProvider, useDashboard } from "@/components/DashboardContext";

const STAGE_WIDTH = 1536;
const STAGE_HEIGHT = 1024;

function DashboardShellInner({ children }) {
  const pathname = usePathname();
  const isDashboard = pathname === "/";
  const activeSection = isDashboard ? "dashboard" : pathname.replace(/^\//, "");

  // For dashboard, we need to render the dashboard-specific components directly in the stage
  // The children prop for dashboard should be null/empty since we render DashboardHome inline
  const dashboardContent = isDashboard ? children : null;
  const otherContent = isDashboard ? null : children;
  const {
    // State
    messages,
    typing,
    playingId,
    audioElapsed,
    audioDuration,
    goals,
    completionLabel,
    searchOpen,
    notifOpen,
    unreadIds,
    contactOpen,
    glowOn,
    mobileNavOpen,
    scale,
    setScale,
    toast,
    setNotifOpen,
    setSearchOpen,
    inputRef,
    notifAreaRef,
    notifPanelRef,
    composerRef,
    // Functions
    showToast,
    sendMessage,
    handleToggleAudio,
    regenerate,
    handleCopy,
    handleFeedback,
    handleMoreMessage,
    resetConversation,
    clearChat,
    downloadResume,
    toggleGoal,
    resetGoals,
    toggleListening,
    handleFileChange,
    handleQuickAction,
    handleMoreAction,
    openSearchResult,
    askFromSheet,
    openNotifications,
    markAllRead,
    handleNotifClick,
    toggleGlow,
    handleContactSent,
    resetDashboard,
    onViewPortfolio,
    onDownloadResume,
    onContact,
    onSuggestion,
    onNavigateSection,
    onAskAI,
    input,
    setInput,
    attachment,
    setAttachment,
    listening,
    moreOpen,
    setMoreOpen,
    onAttachClick,
    onRemoveAttachment,
  } = useDashboard();

  const timersRef = useRef([]);
  const toastTimerRef = useRef(null);
  const listenTimerRef = useRef(null);

  /* ---------- Responsive stage scaling (desktop) ---------- */
  useEffect(() => {
    const updateScale = () => {
      if (window.innerWidth <= 900) {
        setScale(1);
        return;
      }
      const next = Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT);
      setScale(Math.max(0.35, next));
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [setScale]);

  /* ---------- Cleanup timers on unmount ---------- */
  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (listenTimerRef.current) clearTimeout(listenTimerRef.current);
    },
    []
  );

  /* ---------- Audio waveform simulation ---------- */
  useEffect(() => {
    if (!playingId) return undefined;
    const interval = setInterval(() => {
      // We need to update audioElapsed via the context setter
      // Since we can't directly call setAudioElapsed from here, we'll use a ref-based approach
      // For now, we'll handle this in the context provider
    }, 250);
    return () => clearInterval(interval);
  }, [playingId]);

  /* ---------- Global shortcuts ---------- */
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setNotifOpen(false);
        setMoreOpen(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setNotifOpen, setMoreOpen, setSearchOpen]);

  /* ---------- Click-away for notifications & more menu ---------- */
  useEffect(() => {
    const onMouseDown = (event) => {
      const target = event.target;
      if (
        notifOpen &&
        notifAreaRef.current &&
        !notifAreaRef.current.contains(target) &&
        !(notifPanelRef.current && notifPanelRef.current.contains(target))
      ) {
        setNotifOpen(false);
      }
      if (moreOpen && composerRef.current && !composerRef.current.contains(target)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [notifOpen, moreOpen, setNotifOpen, setMoreOpen]);

  return (
    <div className="app-root">
      {isDashboard ? (
        /* Dashboard: Preserve existing stage-based layout */
        <div className="app-desktop" style={{ "--stage-scale": scale }}>
          <div className={`stage ${glowOn ? "" : "no-glow"}`}>
            {/* ambient background */}
            <div className="stage-bg" aria-hidden="true">
              <span className="bg-orb bg-orb-left" />
              <span className="bg-orb bg-orb-center" />
              <span className="bg-orb bg-orb-floor" />
              <span className="bg-orb bg-orb-right" />
              <span className="bg-grid" />
            </div>

            <div className="mobile-header">
              <button
                type="button"
                className="mobile-menu-btn"
                aria-label="Open navigation"
                onClick={() => setMobileNavOpen(true)}
              >
                <Menu size={21} />
              </button>
              <div className="mobile-brand">
                <BrandLogo size={28} idPrefix="mobile" />
                <span>Hridoy AI</span>
              </div>
              <div className="mobile-header-actions">
                <button type="button" aria-label="Search" onClick={() => setSearchOpen(true)}>
                  <Search size={19} />
                </button>
                <button type="button" aria-label="Notifications" onClick={openNotifications}>
                  <Bell size={19} />
                  {unreadIds.length > 0 && <span className="notif-badge">{unreadIds.length}</span>}
                </button>
              </div>
            </div>

            {mobileNavOpen && (
              <button
                type="button"
                className="sidebar-scrim"
                aria-label="Close navigation"
                onClick={() => setMobileNavOpen(false)}
              />
            )}

            <Sidebar
              activeSection={activeSection}
              onNavigate={onNavigateSection}
              mobileOpen={mobileNavOpen}
              onCloseMobile={() => setMobileNavOpen(false)}
              onProfileClick={() => {
                setMobileNavOpen(false);
                setContactOpen(true);
              }}
            />

            <TopBar
              containerRef={notifAreaRef}
              onOpenSearch={() => {
                setSearchOpen(true);
                setNotifOpen(false);
                setMoreOpen(false);
              }}
              onToggleNotifications={openNotifications}
              notificationsOpen={notifOpen}
              unreadCount={unreadIds.length}
              glowOn={glowOn}
              onToggleGlow={toggleGlow}
            />

            {/* Dashboard content - direct children of stage for absolute positioning */}
            {dashboardContent}

            {/* Fixed panels that persist across routes */}
            <RightRail goals={goals} completionLabel={completionLabel} onToggleGoal={toggleGoal} />

            <Composer
              containerRef={composerRef}
              input={input}
              onInputChange={setInput}
              onSend={() => sendMessage()}
              listening={listening}
              onStartListening={toggleListening}
              attachment={attachment}
              onAttachClick={() => setMoreOpen(false)}
              onFileChange={handleFileChange}
              onRemoveAttachment={() => setAttachment(null)}
              onQuickAction={handleQuickAction}
              moreOpen={moreOpen}
              setMoreOpen={setMoreOpen}
              onMoreAction={handleMoreAction}
              inputRef={inputRef}
            />

            <div className="footer-tagline" aria-hidden="true">
              <span className="tagline-line left" />
              <div className="tagline-text">
                <span>Code</span>
                <i>•</i>
                <span>Create</span>
                <i>•</i>
                <span>Innovate</span>
                <i>•</i>
                <span>Inspire</span>
              </div>
              <span className="tagline-line right" />
            </div>

            {notifOpen && (
              <div ref={notifPanelRef}>
                <NotificationsPanel
                  unreadIds={unreadIds}
                  onMarkAllRead={markAllRead}
                  onClose={() => setNotifOpen(false)}
                  onItemClick={handleNotifClick}
                />
              </div>
            )}

            <SearchPalette
              open={searchOpen}
              onClose={() => setSearchOpen(false)}
              onSelect={openSearchResult}
            />

            <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} onSent={handleContactSent} />

            <Toast toast={toast} />
          </div>
        </div>
      ) : (
        /* Other pages: Full-screen layout with sidebar + main content */
        <div className="app-fullscreen">
          <div className="fullscreen-bg" aria-hidden="true">
            <span className="bg-orb bg-orb-left" />
            <span className="bg-orb bg-orb-center" />
            <span className="bg-orb bg-orb-floor" />
            <span className="bg-orb bg-orb-right" />
            <span className="bg-grid" />
          </div>

          <div className="mobile-header">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open navigation"
              onClick={() => setMobileNavOpen(true)}
            >
              <Menu size={21} />
            </button>
            <div className="mobile-brand">
              <BrandLogo size={28} idPrefix="mobile" />
              <span>Hridoy AI</span>
            </div>
            <div className="mobile-header-actions">
              <button type="button" aria-label="Search" onClick={() => setSearchOpen(true)}>
                <Search size={19} />
              </button>
              <button type="button" aria-label="Notifications" onClick={openNotifications}>
                <Bell size={19} />
                {unreadIds.length > 0 && <span className="notif-badge">{unreadIds.length}</span>}
              </button>
            </div>
          </div>

          {mobileNavOpen && (
            <button
              type="button"
              className="sidebar-scrim"
              aria-label="Close navigation"
              onClick={() => setMobileNavOpen(false)}
            />
          )}

          <Sidebar
            activeSection={activeSection}
            onNavigate={onNavigateSection}
            mobileOpen={mobileNavOpen}
            onCloseMobile={() => setMobileNavOpen(false)}
            onProfileClick={() => {
              setMobileNavOpen(false);
              setContactOpen(true);
            }}
          />

          <TopBar
            containerRef={notifAreaRef}
            onOpenSearch={() => {
              setSearchOpen(true);
              setNotifOpen(false);
              setMoreOpen(false);
            }}
            onToggleNotifications={openNotifications}
            notificationsOpen={notifOpen}
            unreadCount={unreadIds.length}
            glowOn={glowOn}
            onToggleGlow={toggleGlow}
          />

          <main className="fullscreen-main">
            {children}
          </main>

          {notifOpen && (
            <div ref={notifPanelRef}>
              <NotificationsPanel
                unreadIds={unreadIds}
                onMarkAllRead={markAllRead}
                onClose={() => setNotifOpen(false)}
                onItemClick={handleNotifClick}
              />
            </div>
          )}

          <SearchPalette
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onSelect={openSearchResult}
          />

          <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} onSent={handleContactSent} />

          <Toast toast={toast} />
        </div>
      )}
    </div>
  );
}

export default function DashboardShell({ children, activeSection }) {
  return (
    <DashboardProvider>
      <DashboardShellInner children={children} activeSection={activeSection} />
    </DashboardProvider>
  );
}