"use client";

import { Search, Bell, Sun, Moon } from "lucide-react";

export default function TopBar({
  containerRef,
  onOpenSearch,
  onToggleNotifications,
  notificationsOpen,
  unreadCount,
  glowOn,
  onToggleGlow,
}) {
  return (
    <div className="topbar" ref={containerRef}>
      <button type="button" className="topbar-search" onClick={onOpenSearch}>
        <Search size={17} strokeWidth={2} />
        <span>Search anything...</span>
        <kbd>⌘K</kbd>
      </button>

      <button
        type="button"
        className={`topbar-icon-btn ${notificationsOpen ? "is-active" : ""}`}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        onClick={onToggleNotifications}
      >
        <Bell size={27} strokeWidth={1.7} fill="currentColor" style={{ transform: "translateY(-2px)" }} />
        {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
      </button>

      <button
        type="button"
        className="topbar-icon-btn"
        aria-label={glowOn ? "Turn ambient glow off" : "Turn ambient glow on"}
        title={glowOn ? "Ambient glow: on" : "Ambient glow: off"}
        onClick={onToggleGlow}
      >
        {glowOn ? <Sun size={22} strokeWidth={2} /> : <Moon size={19} strokeWidth={2} />}
      </button>
    </div>
  );
}
