"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  BriefcaseBusiness,
  Code2,
  Star,
  FileText,
  Box,
  PencilLine,
  MessagesSquare,
  Mail,
  X,
} from "lucide-react";
import { FaGithub, FaLinkedinIn, FaYoutube, FaGlobe } from "react-icons/fa";
import BrandLogo from "@/components/BrandLogo";
import { useContent } from "@/components/ContentContext";
import { NAV_ITEMS, QUICK_LINKS } from "@/lib/data";

const NAV_ICONS = {
  dashboard: House,
  portfolio: BriefcaseBusiness,
  projects: Code2,
  skills: Star,
  resume: FileText,
  services: Box,
  blog: PencilLine,
  testimonials: MessagesSquare,
  contact: Mail,
};

const NAV_HREFS = {
  dashboard: "/",
  portfolio: "/portfolio",
  projects: "/projects",
  skills: "/skills",
  resume: "/resume",
  services: "/services",
  blog: "/blog",
  testimonials: "/testimonials",
  contact: "/contact",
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
  const pathname = usePathname();
  const { profile } = useContent();
  const websiteHref = profile.website?.startsWith("http")
    ? profile.website
    : `https://${profile.website}`;
  const quickLinks = QUICK_LINKS.map((link) => {
    if (link.id === "github") return { ...link, href: profile.social?.github || link.href };
    if (link.id === "linkedin") return { ...link, href: profile.social?.linkedin || link.href };
    if (link.id === "youtube") return { ...link, href: profile.social?.youtube || link.href };
    if (link.id === "website") return { ...link, href: websiteHref || link.href };
    return link;
  });
  const shortRole = profile.title?.split("&")[0]?.trim() || "Full-Stack Developer";

  const isActive = (id) => {
    if (id === "dashboard") return pathname === "/";
    return pathname === NAV_HREFS[id];
  };

  return (
    <aside className={`sidebar ${mobileOpen ? "drawer-open" : ""}`} aria-label="Main navigation">
      <div className="sidebar-inner">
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
            const itemActive = isActive(item.id);
            const href = NAV_HREFS[item.id];
            return (
              <Link
                key={item.id}
                href={href}
                className={`nav-item ${itemActive ? "active" : ""}`}
                aria-current={itemActive ? "page" : undefined}
                onClick={() => {
                  if (mobileOpen) onCloseMobile();
                  if (onNavigate) onNavigate(item.id);
                }}
              >
                <Icon
                  size={28}
                  strokeWidth={itemActive ? 2.1 : 1.8}
                  fill={itemActive && item.id === "dashboard" ? "currentColor" : "none"}
                  className="nav-icon"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-divider" />

        <div className="quick-links">
          <div className="quick-title">Quick Links</div>
          <div className="quick-list">
            {quickLinks.map((link) => (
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
            <img src="/assets/avatar.jpg" alt={profile.name} className="profile-avatar" />
          </span>
          <span className="profile-copy">
            <span className="profile-name">{profile.name}</span>
            <span className="profile-role">{shortRole}</span>
          </span>
          <span className="profile-online" aria-label="Online" />
        </button>
      </div>
    </aside>
  );
}