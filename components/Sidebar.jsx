"use client";

import {
  House,
  BriefcaseBusiness,
  Code2,
  Star,
  FileText,
  Box,
  PencilLine,
  MessagesSquare,
  Settings,
  Mail,
  X,
} from "lucide-react";
import { FaGithub, FaLinkedinIn, FaYoutube, FaGlobe } from "react-icons/fa";
import BrandLogo from "@/components/BrandLogo";
import { NAV_ITEMS, QUICK_LINKS, PROFILE } from "@/lib/data";

const NAV_ICONS = {
  dashboard: House,
  portfolio: BriefcaseBusiness,
  projects: Code2,
  skills: Star,
  resume: FileText,
  services: Box,
  blog: PencilLine,
  testimonials: MessagesSquare,
  settings: Settings,
  contact: Mail,
};

function QuickLinkIcon({ id }) {
  if (id === "github") {
    return (
      <span className="quick-icon quick-icon-github">
        <FaGithub size={19} />
      </span>
    );
  }
  if (id === "linkedin") {
    return (
      <span className="quick-icon quick-icon-linkedin">
        <FaLinkedinIn size={15} />
      </span>
    );
  }
  if (id === "youtube") {
    return (
      <span className="quick-icon quick-icon-youtube">
        <FaYoutube size={16} />
      </span>
    );
  }
  return (
    <span className="quick-icon quick-icon-globe">
      <FaGlobe size={16} />
    </span>
  );
}

export default function Sidebar({
  activeSection,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  onProfileClick,
}) {
  return (
    <aside className={`sidebar ${mobileOpen ? "drawer-open" : ""}`} aria-label="Main navigation">
      <div className="brand">
        <BrandLogo size={52} className="brand-logo" idPrefix="sidebar" />
        <div className="brand-copy">
          <div className="brand-name">Hridoy AI</div>
          <div className="brand-tag">Developer • Creator • Innovator</div>
        </div>
        <button
          type="button"
          className="sidebar-close"
          aria-label="Close menu"
          onClick={onCloseMobile}
        >
          <X size={20} />
        </button>
      </div>

      <nav className="nav-list">
        {NAV_ITEMS.map((item) => {
          const Icon = NAV_ICONS[item.id];
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${isActive ? "active" : ""}`}
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon
                size={28}
                strokeWidth={isActive ? 2.1 : 1.8}
                fill={isActive && item.id === "dashboard" ? "currentColor" : "none"}
                className="nav-icon"
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-divider" />

      <div className="quick-links">
        <div className="quick-title">Quick Links</div>
        <div className="quick-list">
          {QUICK_LINKS.map((link) => (
            <a
              key={link.id}
              className="quick-link"
              href={link.href}
              target="_blank"
              rel="noreferrer noopener"
            >
              <QuickLinkIcon id={link.id} />
              <span>{link.label}</span>
            </a>
          ))}
        </div>
      </div>

      <button type="button" className="profile-card" onClick={onProfileClick}>
        <span className="profile-avatar-wrap">
          <img src="/assets/avatar.jpg" alt={PROFILE.name} className="profile-avatar" />
        </span>
        <span className="profile-copy">
          <span className="profile-name">{PROFILE.name}</span>
          <span className="profile-role">Full-Stack Developer</span>
        </span>
        <span className="profile-online" aria-label="Online" />
      </button>
    </aside>
  );
}
