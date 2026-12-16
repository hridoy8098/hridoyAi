"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  Gauge,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  RefreshCw,
  Settings,
  Sparkles,
  Trash2,
  X,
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
  },
  {
    id: "projects",
    label: "Projects",
    title: "Projects",
    subtitle: "Case studies shown in the portfolio and projects panels.",
    Icon: FolderKanban,
  },
  {
    id: "services",
    label: "Services",
    title: "Services",
    subtitle: "The offers visitors see in the services panel.",
    Icon: Boxes,
  },
  {
    id: "skills",
    label: "Skills",
    title: "Skills",
    subtitle: "Proficiency bars grouped by discipline.",
    Icon: Gauge,
  },
  {
    id: "messages",
    label: "Messages",
    title: "Messages",
    subtitle: "Inquiries sent through the portfolio contact form.",
    Icon: MessageSquare,
  },
  {
    id: "settings",
    label: "Settings",
    title: "Profile settings",
    subtitle: "Identity, bio, website and social links.",
    Icon: Settings,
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

export default function AdminDashboard({ initialData, user, dbError = "" }) {
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [skillGroup, setSkillGroup] = useState("all");
  const [messageFilter, setMessageFilter] = useState("all");
  const [modal, setModal] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [dbWarning, setDbWarning] = useState(dbError);
  const toastTimer = useRef(null);

  const active = NAV_ITEMS.find((item) => item.id === tab) || NAV_ITEMS[0];
  const unread = data.messages.filter((message) => !message.is_read).length;

  const showToast = useCallback((type, text) => {
    setToast({ type, text });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3600);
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
    if (tab === "messages") refresh();
  }, [tab, refresh]);

  const navigate = (id) => {
    setTab(id);
    setSidebarOpen(false);
    setQuery("");
    setSkillGroup("all");
    setMessageFilter("all");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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
            return (
              <button
                type="button"
                key={item.id}
                className={`admin-nav-item ${tab === item.id ? "is-active" : ""}`}
                onClick={() => navigate(item.id)}
                aria-current={tab === item.id ? "page" : undefined}
              >
                <span className="admin-nav-icon">
                  <Icon size={18} />
                </span>
                <span>{item.label}</span>
                {badge ? <span className="admin-nav-badge">{badge}</span> : <ChevronRight size={15} className="admin-nav-chevron" />}
              </button>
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
            <span className="admin-user-avatar">{initials(user?.name)}</span>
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
            <div className="admin-topbar-user">
              <span className="admin-user-avatar">{initials(user?.name)}</span>
              <span>
                <strong>{user?.name}</strong>
                <small>{user?.email}</small>
              </span>
            </div>
            <button type="button" className="admin-icon-btn" onClick={logout} title="Sign out">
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

          {tab === "overview" && (
            <AdminOverview
              data={data}
              user={user}
              onNavigate={navigate}
              onCreate={openCreate}
              onOpenMessage={openMessage}
            />
          )}

          {tab === "projects" && (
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

          {tab === "services" && (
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

          {tab === "skills" && (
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

          {tab === "messages" && (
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

          {tab === "settings" && (
            <AdminSettings settings={data.settings} onSave={saveSettings} saving={saving} />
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

      {toast && (
        <div className={`admin-toast is-${toast.type}`} role="status">
          <span className="admin-toast-dot" />
          {toast.text}
        </div>
      )}
    </div>
  );
}
