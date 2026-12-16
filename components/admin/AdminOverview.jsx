"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CalendarDays,
  FolderKanban,
  Gauge,
  Inbox,
  Mail,
  MapPin,
  Pencil,
  Plus,
  Settings2,
  Sparkles,
  Star,
  Globe,
} from "lucide-react";
import { formatRelative, initials, truncate } from "./utils";

const STAT_ACCENTS = ["blue", "violet", "cyan", "amber"];

export default function AdminOverview({
  data,
  user,
  onNavigate,
  onCreate,
  onOpenMessage,
}) {
  const { projects, services, skills, messages, settings } = data;
  const unread = messages.filter((message) => !message.is_read).length;
  const publishedProjects = projects.filter((project) => project.published).length;
  const featuredProjects = projects.filter((project) => project.featured).length;
  const recentMessages = messages.slice(0, 3);
  const firstName = (settings.profile_name || user?.name || "Hridoy").split(" ")[0];

  const stats = [
    {
      label: "Projects",
      value: projects.length,
      foot: `${publishedProjects} live · ${featuredProjects} featured`,
      icon: FolderKanban,
    },
    {
      label: "Services",
      value: services.length,
      foot: `${services.filter((service) => service.published).length} visible on site`,
      icon: Boxes,
    },
    {
      label: "Skills",
      value: skills.length,
      foot: `${skills.filter((skill) => skill.published).length} public skill bars`,
      icon: Gauge,
    },
    {
      label: "Unread messages",
      value: unread,
      foot: `${messages.length} total inquiries`,
      icon: Inbox,
    },
  ];

  return (
    <div className="admin-overview">
      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            <Sparkles size={14} />
            Portfolio dashboard
          </span>
          <h1>
            Welcome back, <span>{firstName}</span>
          </h1>
          <p>
            Everything on your public portfolio is managed from here. Changes go live as soon as
            you save.
          </p>
        </div>
        <div className="admin-welcome-side">
          <div className="admin-db-badge">
            <span className="admin-db-dot" />
            MySQL connected
          </div>
          <button type="button" className="admin-btn admin-btn-primary" onClick={() => onCreate("project")}>
            <Plus size={16} />
            New project
          </button>
        </div>
      </section>

      <div className="admin-stats">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <article className={`admin-stat-card accent-${STAT_ACCENTS[index]}`} key={stat.label}>
              <span className="admin-stat-icon">
                <Icon size={20} />
              </span>
              <strong>{stat.value}</strong>
              <span className="admin-stat-label">{stat.label}</span>
              <small>{stat.foot}</small>
            </article>
          );
        })}
      </div>

      <div className="admin-overview-grid">
        <section className="admin-panel admin-span-2">
          <header className="admin-panel-head">
            <div>
              <h2>Latest inquiries</h2>
              <p>New messages from the portfolio contact form.</p>
            </div>
            <button type="button" className="admin-text-btn" onClick={() => onNavigate("messages")}>
              Open inbox
              <ArrowRight size={14} />
            </button>
          </header>

          {recentMessages.length ? (
            <div className="admin-recent-messages">
              {recentMessages.map((message) => (
                <button
                  type="button"
                  className={`admin-recent-message ${message.is_read ? "" : "is-unread"}`}
                  key={message.id}
                  onClick={() => onOpenMessage(message)}
                >
                  <span className="admin-avatar">{initials(message.name)}</span>
                  <span className="admin-recent-copy">
                    <span className="admin-recent-top">
                      <strong>{message.name}</strong>
                      <small>{formatRelative(message.created_at)}</small>
                    </span>
                    <span className="admin-recent-subject">{message.subject}</span>
                    <span className="admin-recent-snippet">{truncate(message.message, 92)}</span>
                  </span>
                  {!message.is_read && <span className="admin-unread-dot" />}
                </button>
              ))}
            </div>
          ) : (
            <div className="admin-panel-empty">
              <Mail size={20} />
              <p>No messages yet. Contact form submissions will appear here.</p>
            </div>
          )}
        </section>

        <section className="admin-panel">
          <header className="admin-panel-head">
            <div>
              <h2>Quick actions</h2>
              <p>Jump straight into editing.</p>
            </div>
          </header>
          <div className="admin-quick-list">
            <button type="button" onClick={() => onCreate("project")}>
              <span className="admin-quick-icon accent-blue">
                <FolderKanban size={17} />
              </span>
              <span>
                <strong>Add a project</strong>
                <small>Publish a new case study</small>
              </span>
              <Plus size={15} />
            </button>
            <button type="button" onClick={() => onCreate("service")}>
              <span className="admin-quick-icon accent-violet">
                <Boxes size={17} />
              </span>
              <span>
                <strong>Add a service</strong>
                <small>Offer a new capability</small>
              </span>
              <Plus size={15} />
            </button>
            <button type="button" onClick={() => onCreate("skill")}>
              <span className="admin-quick-icon accent-cyan">
                <Gauge size={17} />
              </span>
              <span>
                <strong>Add a skill</strong>
                <small>Extend the skills panel</small>
              </span>
              <Plus size={15} />
            </button>
            <button type="button" onClick={() => onNavigate("settings")}>
              <span className="admin-quick-icon accent-amber">
                <Settings2 size={17} />
              </span>
              <span>
                <strong>Edit profile</strong>
                <small>Bio, links and availability</small>
              </span>
              <ArrowUpRight size={15} />
            </button>
          </div>
        </section>

        <section className="admin-panel admin-span-2">
          <header className="admin-panel-head">
            <div>
              <h2>Project pipeline</h2>
              <p>Live status of every case study on the portfolio.</p>
            </div>
            <button type="button" className="admin-text-btn" onClick={() => onNavigate("projects")}>
              Manage projects
              <ArrowRight size={14} />
            </button>
          </header>

          <div className="admin-pipeline">
            {projects.length ? (
              projects.map((project) => (
                <div className="admin-pipeline-row" key={project.id}>
                  <span className="admin-pipeline-thumb">
                    {project.image ? (
                      <img src={project.image} alt="" loading="lazy" />
                    ) : (
                      <span>{initials(project.title)}</span>
                    )}
                  </span>
                  <span className="admin-pipeline-copy">
                    <strong>{project.title}</strong>
                    <small>{project.category || "Project"}</small>
                  </span>
                  {project.featured ? (
                    <span className="admin-featured-tag">
                      <Star size={12} />
                      Featured
                    </span>
                  ) : (
                    <span className="admin-featured-tag is-muted">Standard</span>
                  )}
                  <span className={`admin-status ${project.published ? "is-live" : "is-draft"}`}>
                    <span className="admin-status-dot" />
                    {project.published ? "Live" : "Draft"}
                  </span>
                </div>
              ))
            ) : (
              <div className="admin-panel-empty">
                <FolderKanban size={20} />
                <p>No projects yet. Add your first case study.</p>
              </div>
            )}
          </div>
        </section>

        <section className="admin-panel">
          <header className="admin-panel-head">
            <div>
              <h2>Public profile</h2>
              <p>What visitors see in the portfolio panel.</p>
            </div>
          </header>

          <div className="admin-profile-snapshot">
            <span className="admin-profile-avatar">
              <img src="/assets/avatar.jpg" alt="" />
              <i />
            </span>
            <strong>{settings.profile_name || "Hridoy Hussain"}</strong>
            <span className="admin-profile-title">{settings.profile_title || "Full-Stack Developer & AI/ML Engineer"}</span>
            <div className="admin-profile-meta">
              <span>
                <Mail size={13} /> {settings.profile_email || "hello@hridoyhussain.dev"}
              </span>
              <span>
                <MapPin size={13} /> {settings.profile_location || "Dhaka, Bangladesh"}
              </span>
              <span>
                <Globe size={13} /> {settings.profile_website || "hridoyhussain.vercel.app"}
              </span>
              <span>
                <CalendarDays size={13} /> {settings.availability || "Available for freelance work"}
              </span>
            </div>
            <button type="button" className="admin-btn admin-btn-ghost admin-btn-block" onClick={() => onNavigate("settings")}>
              <Pencil size={15} />
              Edit profile
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
