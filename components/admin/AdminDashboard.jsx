"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Boxes,
  Camera,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  Gauge,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  MousePointer,
  RefreshCw,
  Settings,
  Sparkles,
  Trash2,
  User,
  X,
  Activity,
  Globe,
  Users,
  Target,
  Download,
  Smartphone,
  Monitor,
  Tablet,
  Filter,
  Search,
  ChevronLeft,
} from "lucide-react";
import AdminOverview from "./AdminOverview";
import AdminProjects from "./AdminProjects";
import AdminServices from "./AdminServices";
import AdminSkills from "./AdminSkills";
import AdminMessages from "./AdminMessages";
import AdminSettings from "./AdminSettings";
import { ProjectForm, ServiceForm, SkillForm } from "./AdminForms";
import { AdminModal } from "./ui";
import { formatDateTime, initials } from "./utils";

const NAV_ITEMS = [
  {
    id: "overview",
    label: "Overview",
    title: "Overview",
    subtitle: "A snapshot of your portfolio content and inquiries.",
    Icon: LayoutDashboard,
    href: "/admin/overview",
  },
  {
    id: "projects",
    label: "Projects",
    title: "Projects",
    subtitle: "Case studies shown in the portfolio and projects panels.",
    Icon: FolderKanban,
    href: "/admin/projects",
  },
  {
    id: "services",
    label: "Services",
    title: "Services",
    subtitle: "The offers visitors see in the services panel.",
    Icon: Boxes,
    href: "/admin/services",
  },
  {
    id: "skills",
    label: "Skills",
    title: "Skills",
    subtitle: "Proficiency bars grouped by discipline.",
    Icon: Gauge,
    href: "/admin/skills",
  },
  {
    id: "messages",
    label: "Messages",
    title: "Messages",
    subtitle: "Inquiries sent through the portfolio contact form.",
    Icon: MessageSquare,
    href: "/admin/messages",
  },
  {
    id: "settings",
    label: "Settings",
    title: "Profile settings",
    subtitle: "Identity, bio, website and social links.",
    Icon: Settings,
    href: "/admin/settings",
  },
  {
    id: "analytics-overview",
    label: "Analytics",
    title: "Analytics Overview",
    subtitle: "Complete website analytics and visitor insights.",
    Icon: BarChart3,
    href: "/admin/analytics/overview",
  },
  {
    id: "analytics-live",
    label: "Live Visitors",
    title: "Live Visitors",
    subtitle: "Real-time visitor monitoring.",
    Icon: Activity,
    href: "/admin/analytics/live",
  },
  {
    id: "analytics-traffic",
    label: "Traffic",
    title: "Traffic Sources",
    subtitle: "Where your visitors come from.",
    Icon: Globe,
    href: "/admin/analytics/traffic",
  },
  {
    id: "analytics-pages",
    label: "Pages",
    title: "Page Analytics",
    subtitle: "Page performance and engagement.",
    Icon: MousePointer,
    href: "/admin/analytics/pages",
  },
  {
    id: "analytics-events",
    label: "Events",
    title: "Event Analytics",
    subtitle: "Visitor interactions and conversions.",
    Icon: Target,
    href: "/admin/analytics/events",
  },
  {
    id: "analytics-conversions",
    label: "Conversions",
    title: "Conversion Analytics",
    subtitle: "Track leads and business outcomes.",
    Icon: Target,
    href: "/admin/analytics/conversions",
  },
  {
    id: "analytics-geography",
    label: "Geography",
    title: "Geographic Analytics",
    subtitle: "Visitor locations worldwide.",
    Icon: Globe,
    href: "/admin/analytics/geography",
  },
  {
    id: "analytics-devices",
    label: "Devices",
    title: "Device Analytics",
    subtitle: "Browser, OS, and device breakdown.",
    Icon: Smartphone,
    href: "/admin/analytics/devices",
  },
  {
    id: "analytics-settings",
    label: "Analytics Settings",
    title: "Analytics Settings",
    subtitle: "Configure tracking and privacy.",
    Icon: Settings,
    href: "/admin/analytics/settings",
  },
];

const RESOURCE_BY_TYPE = {
  project: "projects",
  service: "services",
  skill: "skills",
  message: "messages",
};

async function adminRequest(url, options = {}) {
  const csrfToken = document.cookie
    .split("; ")
    .find((c) => c.startsWith("hridoy_admin_csrf="))
    ?.split("=")[1];

  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
    },
    ...options,
  });

  if (response.status === 401) {
    window.location.assign("/admin/login");
    throw new Error("Your session expired. Please sign in again.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

export default function AdminDashboard({ initialData, user, dbError = "", defaultTab = "overview" }) {
  const pathname = usePathname();
  const currentTab = pathname.split("/admin/")[1] || defaultTab;
  const [data, setData] = useState(initialData);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [skillGroup, setSkillGroup] = useState("all");
  const [messageFilter, setMessageFilter] = useState("all");
  const [modal, setModal] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [dbWarning, setDbWarning] = useState(dbError);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  // Analytics state
  const [analyticsRange, setAnalyticsRange] = useState("7d");
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const toastTimer = useRef(null);

  const active = NAV_ITEMS.find((item) => item.id === currentTab) || NAV_ITEMS[0];
  const unread = data.messages.filter((message) => !message.is_read).length;

  const showToast = useCallback((type, text) => {
    setToast({ type, text });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3600);
  }, [showToast]);

  // Analytics functions
  const refreshAnalytics = useCallback(async () => {
    if (!currentTab.startsWith("analytics")) return true;
    setAnalyticsLoading(true);
    try {
      const response = await adminRequest(`/api/admin/analytics/data?type=summary&range=${analyticsRange}`);
      if (response.ok && response.data) {
        setAnalyticsData(prev => ({ ...prev, summary: response.data }));
      }
      return true;
    } catch (error) {
      showToast("error", error.message);
      return false;
    } finally {
      setAnalyticsLoading(false);
    }
  }, [analyticsRange, showToast]);

  const saveAnalyticsSettings = useCallback(async (settings) => {
    setSaving(true);
    try {
      const response = await adminRequest("/api/admin/analytics/data", {
        method: "PUT",
        body: JSON.stringify({ type: 'settings', settings })
      });
      if (response.ok) {
        showToast("success", "Analytics settings saved.");
        return true;
      }
      throw new Error(response.error || "Failed to save settings");
    } catch (error) {
      showToast("error", error.message);
      return false;
    } finally {
      setSaving(false);
    }
  }, [showToast]);

  const openSession = useCallback((sessionId) => {
    window.location.href = `/admin/analytics/sessions/${sessionId}`;
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const refresh = useCallback(async () => {
    try {
      const json = await adminRequest("/api/admin/data");
      setData(json);
      setDbWarning("");
      return true;
    } catch (error) {
      showToast("error", error.message);
      return false;
    }
  }, [showToast]);

  useEffect(() => {
    if (currentTab === "messages") refresh();
  }, [currentTab, refresh]);

  const openCreate = (type) => {
    setModal({ type, item: null });
  };

  const openEdit = (type, item) => {
    setModal({ type, item });
  };

  const saveRecord = async (type, form) => {
    const resource = RESOURCE_BY_TYPE[type];
    const item = modal?.item;
    setSaving(true);
    try {
      await adminRequest(
        `/api/admin/resources/${resource}${item?.id ? `/${item.id}` : ""}`,
        {
          method: item?.id ? "PATCH" : "POST",
          body: JSON.stringify(form),
        }
      );
      setModal(null);
      await refresh();
      showToast("success", item?.id ? "Changes saved." : "Record created.");
    } catch (error) {
      showToast("error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleField = async (type, item, field) => {
    const resource = RESOURCE_BY_TYPE[type];
    const next = item[field] ? 0 : 1;

    setData((prev) => ({
      ...prev,
      [resource]: prev[resource].map((record) =>
        record.id === item.id ? { ...record, [field]: next } : record
      ),
    }));

    try {
      await adminRequest(`/api/admin/resources/${resource}/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: next }),
      });
      const label = field === "published" ? (next ? "Published." : "Moved to draft.") : next ? "Featured." : "Removed from featured.";
      showToast("success", label);
    } catch (error) {
      showToast("error", error.message);
      refresh();
    }
  };

  const deleteRecord = async (type, item) => {
    const label = item.title || item.name || "this item";
    if (!window.confirm(`Delete “${label}”? This cannot be undone.`)) return;

    const resource = RESOURCE_BY_TYPE[type];
    setSaving(true);
    try {
      await adminRequest(`/api/admin/resources/${resource}/${item.id}`, {
        method: "DELETE",
      });
      if (selectedMessage?.id === item.id) setSelectedMessage(null);
      if (modal?.item?.id === item.id) setModal(null);
      await refresh();
      showToast("success", "Deleted successfully.");
    } catch (error) {
      showToast("error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const setMessageRead = async (message, read, announce = false) => {
    setData((prev) => ({
      ...prev,
      messages: prev.messages.map((record) =>
        record.id === message.id ? { ...record, is_read: read ? 1 : 0 } : record
      ),
    }));
    setSelectedMessage((prev) =>
      prev?.id === message.id ? { ...prev, is_read: read ? 1 : 0 } : prev
    );

    try {
      await adminRequest(`/api/admin/resources/messages/${message.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_read: read ? 1 : 0 }),
      });
      if (announce) showToast("success", read ? "Marked as read." : "Marked as unread.");
    } catch (error) {
      showToast("error", error.message);
      refresh();
    }
  };

  const openMessage = (message) => {
    setSelectedMessage(message);
    if (!message.is_read) setMessageRead(message, true);
  };

  const markAllRead = async () => {
    const unreadMessages = data.messages.filter((message) => !message.is_read);
    if (!unreadMessages.length) return;

    setData((prev) => ({
      ...prev,
      messages: prev.messages.map((message) => ({ ...message, is_read: 1 })),
    }));

    try {
      await Promise.all(
        unreadMessages.map((message) =>
          adminRequest(`/api/admin/resources/messages/${message.id}`, {
            method: "PATCH",
            body: JSON.stringify({ is_read: 1 }),
          })
        )
      );
      showToast("success", `${unreadMessages.length} messages marked as read.`);
    } catch (error) {
      showToast("error", error.message);
      refresh();
    }
  };

  const saveSettings = async (values) => {
    setSaving(true);
    try {
      const json = await adminRequest("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify(values),
      });
      setData((prev) => ({ ...prev, settings: json.settings }));
      showToast("success", "Profile settings saved.");
    } catch (error) {
      showToast("error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    try {
      await adminRequest("/api/admin/logout", { method: "POST" });
    } catch {
      // ignore — still navigate away
    }
    window.location.assign("/admin/login");
  };

  const fetchProfile = useCallback(async () => {
    try {
      const json = await adminRequest("/api/admin/profile");
      setProfileForm((prev) => ({ ...prev, name: json.user.name, email: json.user.email }));
      // Update user in parent state via data refresh
      await refresh();
    } catch (error) {
      showToast("error", error.message);
    }
  }, [adminRequest, refresh, showToast]);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    if (profileSaving) return;

    const { name, email, currentPassword, newPassword, confirmPassword } = profileForm;
    if (!name.trim() || !email.trim()) {
      showToast("error", "Name and email are required.");
      return;
    }
    if (newPassword && newPassword.length < 8) {
      showToast("error", "New password must be at least 8 characters.");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      showToast("error", "New passwords do not match.");
      return;
    }
    if (newPassword && !currentPassword) {
      showToast("error", "Current password is required to change password.");
      return;
    }

    setProfileSaving(true);
    try {
      await adminRequest("/api/admin/profile", {
        method: "PUT",
        body: JSON.stringify(profileForm),
      });
      await refresh();
      setProfileForm({ name: "", email: "", currentPassword: "", newPassword: "", confirmPassword: "" });
      setProfileModalOpen(false);
      showToast("success", "Profile updated.");
    } catch (error) {
      showToast("error", error.message);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      showToast("error", "Invalid file type. Use JPEG, PNG, WebP, or GIF.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast("error", "File too large. Maximum 2MB.");
      return;
    }

    setAvatarUploading(true);
    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const csrfToken = document.cookie
        .split("; ")
        .find((c) => c.startsWith("hridoy_admin_csrf="))
        ?.split("=")[1];

      const response = await fetch("/api/admin/profile/avatar", {
        method: "POST",
        headers: {
          ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
        },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Upload failed");

      await refresh();
      showToast("success", "Avatar updated.");
    } catch (error) {
      showToast("error", error.message);
    } finally {
      setAvatarUploading(false);
      event.target.value = "";
    }
  };

  const handleAvatarRemove = async () => {
    if (!confirm("Remove your profile picture?")) return;

    setAvatarUploading(true);
    try {
      const csrfToken = document.cookie
        .split("; ")
        .find((c) => c.startsWith("hridoy_admin_csrf="))
        ?.split("=")[1];

      const response = await fetch("/api/admin/profile/avatar", {
        method: "DELETE",
        headers: {
          ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
        },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Delete failed");

      await refresh();
      showToast("success", "Avatar removed.");
    } catch (error) {
      showToast("error", error.message);
    } finally {
      setAvatarUploading(false);
    }
  };

  const badgeFor = (id) => {
    if (id === "projects") return data.projects.length;
    if (id === "services") return data.services.length;
    if (id === "skills") return data.skills.length;
    if (id === "messages" && unread) return unread;
    return null;
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="admin-sidebar-brand">
          <span className="admin-brand-mark">
            <Sparkles size={19} />
          </span>
          <span className="admin-brand-copy">
            <strong>Hridoy AI</strong>
            <small>Admin console</small>
          </span>
          <button
            type="button"
            className="admin-icon-btn admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          <span className="admin-nav-label">Workspace</span>
          {NAV_ITEMS.map((item) => {
            const Icon = item.Icon;
            const badge = badgeFor(item.id);
            const isActive = currentTab === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`admin-nav-item ${isActive ? "is-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="admin-nav-icon">
                  <Icon size={18} />
                </span>
                <span>{item.label}</span>
                {badge ? <span className="admin-nav-badge">{badge}</span> : <ChevronRight size={15} className="admin-nav-chevron" />}
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-foot">
          <Link href="/" target="_blank" className="admin-side-link">
            <ExternalLink size={15} />
            View portfolio
            <ArrowUpRight size={14} />
          </Link>
          <button type="button" className="admin-side-link" onClick={logout}>
            <LogOut size={15} />
            Sign out
          </button>
          <div className="admin-user-card">
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="admin-user-avatar-img" />
            ) : (
              <span className="admin-user-avatar">{initials(user?.name)}</span>
            )}
            <span>
              <strong>{user?.name || "Administrator"}</strong>
              <small>{user?.email}</small>
            </span>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className="admin-nav-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close admin menu"
        />
      )}

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-icon-btn admin-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
          >
            <Menu size={19} />
          </button>

          <div className="admin-topbar-title">
            <span>
              Admin <ChevronRight size={12} /> {active.label}
            </span>
            <h1>{active.title}</h1>
          </div>

          <div className="admin-topbar-actions">
            <button
              type="button"
              className="admin-icon-btn"
              onClick={async () => {
                const ok = await refresh();
                if (ok) showToast("success", "Content refreshed.");
              }}
              title="Refresh content"
              aria-label="Refresh content"
            >
              <RefreshCw size={16} />
            </button>
            <Link href="/" target="_blank" className="admin-btn admin-btn-ghost admin-btn-sm admin-view-site">
              <ExternalLink size={15} />
              View site
            </Link>
            <span className="admin-topbar-divider" />
            <div className="admin-topbar-user-wrapper">
              <button
                type="button"
                className="admin-topbar-user"
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                aria-expanded={profileDropdownOpen}
                aria-haspopup="true"
              >
                {user?.avatar ? (
                  <img src={user.avatar} alt="" className="admin-user-avatar-img" />
                ) : (
                  <span className="admin-user-avatar">{initials(user?.name)}</span>
                )}
                <span className="admin-user-info">
                  <strong>{user?.name}</strong>
                  <small>{user?.email}</small>
                </span>
                <ChevronDown size={14} className={`admin-dropdown-chevron ${profileDropdownOpen ? "rotated" : ""}`} />
              </button>

              {profileDropdownOpen && (
                <div className="admin-profile-dropdown" role="menu">
                  <div className="admin-dropdown-header">
                    {user?.avatar ? (
                      <img src={user.avatar} alt="" className="admin-dropdown-avatar" />
                    ) : (
                      <span className="admin-dropdown-avatar-placeholder">{initials(user?.name)}</span>
                    )}
                    <div>
                      <strong>{user?.name}</strong>
                      <small>{user?.email}</small>
                    </div>
                  </div>
                  <div className="admin-dropdown-divider" />
                  <button
                    type="button"
                    className="admin-dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setProfileModalOpen(true);
                      setProfileForm((prev) => ({ ...prev, name: user?.name || "", email: user?.email || "" }));
                      setProfileDropdownOpen(false);
                    }}
                  >
                    <User size={15} />
                    <span>Edit Profile</span>
                  </button>
                  <Link
                    href="/admin/settings"
                    className="admin-dropdown-item"
                    role="menuitem"
                    onClick={() => setProfileDropdownOpen(false)}
                  >
                    <Settings size={15} />
                    <span>Settings</span>
                  </Link>
                  <div className="admin-dropdown-divider" />
                  <button
                    type="button"
                    className="admin-dropdown-item admin-dropdown-danger"
                    role="menuitem"
                    onClick={logout}
                  >
                    <LogOut size={15} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
            <button type="button" className="admin-icon-btn" onClick={logout} title="Sign out" style={{ display: "none" }}>
              <LogOut size={17} />
            </button>
          </div>
        </header>

        <main className="admin-content">
          {dbWarning && (
            <div className="admin-alert" role="alert">
              <AlertTriangle size={19} />
              <div>
                <strong>Database unavailable</strong>
                <span>{dbWarning}</span>
              </div>
              <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={refresh}>
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          )}

          {currentTab === "overview" && (
            <AdminOverview
              data={data}
              user={user}
              onNavigate={(href) => window.location.href = href}
              onCreate={openCreate}
              onOpenMessage={openMessage}
            />
          )}

          {currentTab === "projects" && (
            <AdminProjects
              projects={data.projects}
              query={query}
              onQuery={setQuery}
              onCreate={() => openCreate("project")}
              onEdit={(item) => openEdit("project", item)}
              onDelete={(item) => deleteRecord("project", item)}
              onToggle={(item, field) => toggleField("project", item, field)}
            />
          )}

          {currentTab === "services" && (
            <AdminServices
              services={data.services}
              query={query}
              onQuery={setQuery}
              onCreate={() => openCreate("service")}
              onEdit={(item) => openEdit("service", item)}
              onDelete={(item) => deleteRecord("service", item)}
              onToggle={(item, field) => toggleField("service", item, field)}
            />
          )}

          {currentTab === "skills" && (
            <AdminSkills
              skills={data.skills}
              query={query}
              onQuery={setQuery}
              group={skillGroup}
              onGroup={setSkillGroup}
              onCreate={() => openCreate("skill")}
              onEdit={(item) => openEdit("skill", item)}
              onDelete={(item) => deleteRecord("skill", item)}
              onToggle={(item, field) => toggleField("skill", item, field)}
            />
          )}

          {currentTab === "messages" && (
            <AdminMessages
              messages={data.messages}
              query={query}
              onQuery={setQuery}
              filter={messageFilter}
              onFilter={setMessageFilter}
              onOpen={openMessage}
              onDelete={(item) => deleteRecord("message", item)}
              onToggleRead={(item) => setMessageRead(item, !item.is_read, true)}
              onMarkAll={markAllRead}
            />
          )}

          {currentTab === "settings" && (
            <AdminSettings settings={data.settings} onSave={saveSettings} saving={saving} />
          )}

          {currentTab === "analytics-overview" && (
            <AdminAnalyticsOverview
              data={data.analytics}
              range={analyticsRange}
              onRangeChange={setAnalyticsRange}
              onRefresh={refreshAnalytics}
            />
          )}

          {currentTab === "analytics-live" && (
            <AdminAnalyticsLive
              data={data.analytics}
              onRefresh={refreshAnalytics}
              onOpenSession={openSession}
            />
          )}

          {currentTab === "analytics-traffic" && (
            <AdminAnalyticsTraffic
              data={data.analytics}
              range={analyticsRange}
              onRangeChange={setAnalyticsRange}
              onRefresh={refreshAnalytics}
            />
          )}

          {currentTab === "analytics-pages" && (
            <AdminAnalyticsPages
              data={data.analytics}
              range={analyticsRange}
              onRangeChange={setAnalyticsRange}
              onRefresh={refreshAnalytics}
            />
          )}

          {currentTab === "analytics-events" && (
            <AdminAnalyticsEvents
              data={data.analytics}
              range={analyticsRange}
              onRangeChange={setAnalyticsRange}
              onRefresh={refreshAnalytics}
            />
          )}

          {currentTab === "analytics-conversions" && (
            <AdminAnalyticsConversions
              data={data.analytics}
              range={analyticsRange}
              onRangeChange={setAnalyticsRange}
              onRefresh={refreshAnalytics}
            />
          )}

          {currentTab === "analytics-geography" && (
            <AdminAnalyticsGeography
              data={data.analytics}
              range={analyticsRange}
              onRangeChange={setAnalyticsRange}
              onRefresh={refreshAnalytics}
            />
          )}

          {currentTab === "analytics-devices" && (
            <AdminAnalyticsDevices
              data={data.analytics}
              range={analyticsRange}
              onRangeChange={setAnalyticsRange}
              onRefresh={refreshAnalytics}
            />
          )}

          {currentTab === "analytics-settings" && (
            <AdminAnalyticsSettings
              settings={data.analytics?.settings}
              onSave={saveAnalyticsSettings}
              saving={saving}
            />
          )}
        </main>
      </div>

      {modal?.type === "project" && (
        <ProjectForm
          key={`project-${modal.item?.id || "new"}`}
          item={modal.item}
          onClose={() => setModal(null)}
          onSave={(form) => saveRecord("project", form)}
          saving={saving}
        />
      )}
      {modal?.type === "service" && (
        <ServiceForm
          key={`service-${modal.item?.id || "new"}`}
          item={modal.item}
          onClose={() => setModal(null)}
          onSave={(form) => saveRecord("service", form)}
          saving={saving}
        />
      )}
      {modal?.type === "skill" && (
        <SkillForm
          key={`skill-${modal.item?.id || "new"}`}
          item={modal.item}
          onClose={() => setModal(null)}
          onSave={(form) => saveRecord("skill", form)}
          saving={saving}
        />
      )}

      {selectedMessage && (
        <AdminModal
          title={`Message from ${selectedMessage.name}`}
          subtitle={selectedMessage.subject}
          onClose={() => setSelectedMessage(null)}
          icon={<Mail size={18} />}
          wide
          busy={saving}
          footer={
            <>
              <button
                type="button"
                className="admin-btn admin-btn-ghost admin-btn-danger"
                onClick={() => deleteRecord("message", selectedMessage)}
              >
                <Trash2 size={15} />
                Delete
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-ghost"
                onClick={() => setMessageRead(selectedMessage, !selectedMessage.is_read, true)}
              >
                {selectedMessage.is_read ? "Mark unread" : "Mark read"}
              </button>
              <a
                className="admin-btn admin-btn-primary"
                href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                  `Re: ${selectedMessage.subject}`
                )}`}
              >
                <Mail size={15} />
                Reply by email
              </a>
            </>
          }
        >
          <div className="admin-message-detail">
            <div className="admin-message-detail-head">
              <span className="admin-avatar">{initials(selectedMessage.name)}</span>
              <div>
                <strong>{selectedMessage.name}</strong>
                <a href={`mailto:${selectedMessage.email}`}>{selectedMessage.email}</a>
              </div>
              <span>{formatDateTime(selectedMessage.created_at)}</span>
            </div>
            <div className="admin-message-detail-subject">
              <span>Subject</span>
              <strong>{selectedMessage.subject}</strong>
            </div>
            <div className="admin-message-body">{selectedMessage.message}</div>
          </div>
        </AdminModal>
      )}

      {profileModalOpen && (
        <AdminModal
          title="Edit Profile"
          subtitle="Update your name, email, password, and profile picture"
          onClose={() => {
            setProfileModalOpen(false);
            setProfileForm({ name: "", email: "", currentPassword: "", newPassword: "", confirmPassword: "" });
          }}
          icon={<User size={18} />}
          wide
          busy={profileSaving || avatarUploading}
          footer={
            <>
              <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setProfileModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" form="admin-profile-form" className="admin-btn admin-btn-primary" disabled={profileSaving}>
                {profileSaving ? <RefreshCw size={15} className="admin-spin" /> : <><Sparkles size={15} /> Save Changes</>}
              </button>
            </>
          }
        >
          <form id="admin-profile-form" onSubmit={handleProfileSubmit} className="admin-profile-form">
            <div className="admin-profile-avatar-section">
              <div className="admin-profile-avatar-preview">
                {user?.avatar ? (
                  <img src={user.avatar} alt="Profile" />
                ) : (
                  <span>{initials(user?.name)}</span>
                )}
              </div>
              <div className="admin-profile-avatar-actions">
                <label className="admin-btn admin-btn-ghost admin-btn-sm admin-avatar-upload-btn">
                  <Camera size={14} />
                  <span>Change</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleAvatarUpload}
                    disabled={avatarUploading}
                    style={{ display: "none" }}
                  />
                </label>
                {user?.avatar && (
                  <button
                    type="button"
                    className="admin-btn admin-btn-ghost admin-btn-sm admin-btn-danger"
                    onClick={handleAvatarRemove}
                    disabled={avatarUploading}
                  >
                    <Trash2 size={14} />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>

            <div className="admin-form-grid">
              <div className="admin-field">
                <label htmlFor="profile-name">Name</label>
                <input
                  type="text"
                  id="profile-name"
                  name="name"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                  autoComplete="name"
                />
              </div>
              <div className="admin-field">
                <label htmlFor="profile-email">Email</label>
                <input
                  type="email"
                  id="profile-email"
                  name="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, email: e.target.value }))}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="admin-profile-divider" />

            <h4 className="admin-profile-section-title">Change Password</h4>
            <p className="admin-profile-section-hint">Leave blank to keep current password</p>

            <div className="admin-form-grid">
              <div className="admin-field">
                <label htmlFor="profile-current-password">Current Password</label>
                <input
                  type="password"
                  id="profile-current-password"
                  name="currentPassword"
                  value={profileForm.currentPassword}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                  autoComplete="current-password"
                />
              </div>
              <div className="admin-field">
                <label htmlFor="profile-new-password">New Password</label>
                <input
                  type="password"
                  id="profile-new-password"
                  name="newPassword"
                  value={profileForm.newPassword}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                  autoComplete="new-password"
                  minLength={8}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="profile-confirm-password">Confirm New Password</label>
                <input
                  type="password"
                  id="profile-confirm-password"
                  name="confirmPassword"
                  value={profileForm.confirmPassword}
                  onChange={(e) => setProfileForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  autoComplete="new-password"
                />
              </div>
            </div>
          </form>
        </AdminModal>
      )}

      {toast && (
        <div className={`admin-toast is-${toast.type}`} role="status">
          <span className="admin-toast-dot" />
          {toast.text}
        </div>
      )}
    </div>
  );
}
