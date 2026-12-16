"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  X,
  CheckCircle2,
  Info,
  Bell,
  Sparkles,
  Mail,
  MapPin,
  Globe,
  Download,
  ArrowRight,
  BriefcaseBusiness,
  Code2,
  Star,
  FileText,
  Box,
  PencilLine,
  MessagesSquare,
  Settings,
  ExternalLink,
  BrainCircuit,
  Bot,
  Network,
  LayoutDashboard,
  Send,
  Check,
  CheckCheck,
  Quote,
  Clock,
  Sun,
} from "lucide-react";
import {
  SEARCH_INDEX,
  NOTIFICATIONS,
  ARTICLES,
  TESTIMONIALS,
  NAV_ITEMS,
} from "@/lib/data";
import { useContent } from "@/components/ContentContext";

export function Toast({ toast }) {
  if (!toast) return null;
  const Icon = toast.tone === "info" ? Info : CheckCircle2;
  return (
    <div className={`toast toast-${toast.tone || "success"}`} role="status" aria-live="polite">
      <Icon size={17} strokeWidth={2.3} />
      <span>{toast.message}</span>
    </div>
  );
}

export function SearchPalette({ open, onClose, onSelect, initialQuery = "" }) {
  const [query, setQuery] = useState(initialQuery);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [open, initialQuery]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_INDEX.slice(0, 9);
    return SEARCH_INDEX.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
    ).slice(0, 12);
  }, [query]);

  if (!open) return null;

  return (
    <div className="modal-backdrop palette-backdrop" onMouseDown={onClose}>
      <div
        className="search-palette"
        role="dialog"
        aria-modal="true"
        aria-label="Search Hridoy AI"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="palette-input-row">
          <Search size={20} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && results[0]) {
                onSelect(results[0].action);
              }
              if (event.key === "Escape") onClose();
            }}
            placeholder="Search sections, projects, skills..."
            aria-label="Search"
          />
          <button type="button" className="palette-close" onClick={onClose} aria-label="Close search">
            <X size={17} />
          </button>
        </div>

        <div className="palette-body">
          <div className="palette-label">{query.trim() ? "Search results" : "Quick jump"}</div>
          {results.length === 0 ? (
            <div className="palette-empty">
              <div className="palette-empty-icon">
                <Search size={22} />
              </div>
              <strong>No results for “{query}”</strong>
              <span>Try “portfolio”, “skills”, “React” or “contact”.</span>
            </div>
          ) : (
            <div className="palette-results">
              {results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="palette-item"
                  onClick={() => onSelect(item.action)}
                >
                  <span className="palette-item-icon">
                    <Sparkles size={16} />
                  </span>
                  <span className="palette-item-copy">
                    <strong>{item.title}</strong>
                    <small>{item.hint}</small>
                  </span>
                  <span className="palette-item-type">{item.type}</span>
                  <ArrowRight size={15} className="palette-item-arrow" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="palette-footer">
          <span>
            <kbd>↵</kbd> Select
          </span>
          <span>
            <kbd>esc</kbd> Close
          </span>
          <span className="palette-footer-brand">Hridoy AI Search</span>
        </div>
      </div>
    </div>
  );
}

export function NotificationsPanel({ unreadIds, onMarkAllRead, onClose, onItemClick }) {
  return (
    <div className="notifications-panel" role="dialog" aria-label="Notifications">
      <div className="notif-head">
        <div>
          <strong>Notifications</strong>
          <span>{unreadIds.length > 0 ? `${unreadIds.length} unread updates` : "You're all caught up"}</span>
        </div>
        <button type="button" onClick={onMarkAllRead} disabled={unreadIds.length === 0}>
          Mark all read
        </button>
      </div>
      <div className="notif-list">
        {NOTIFICATIONS.map((item) => {
          const unread = unreadIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              className={`notif-item ${unread ? "unread" : ""}`}
              onClick={() => onItemClick(item)}
            >
              <span className={`notif-dot tone-${item.tone}`} />
              <span className="notif-copy">
                <strong>{item.title}</strong>
                <span>{item.body}</span>
                <small>{item.time}</small>
              </span>
              {unread && <span className="notif-unread-dot" />}
            </button>
          );
        })}
      </div>
      <button type="button" className="notif-close-row" onClick={onClose}>
        Close notifications
      </button>
    </div>
  );
}

function ContactForm({ onSent, compact = false }) {
  const { profile } = useContent();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;

    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: "New portfolio inquiry",
          message: form.message.trim(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Could not send your message right now.");
      }
      onSent?.(form);
      setForm({ name: "", email: "", message: "" });
    } catch (submitError) {
      setError(submitError.message || "Could not send your message right now.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form className={`contact-form ${compact ? "compact" : ""}`} onSubmit={submit}>
      <label>
        <span>Your name</span>
        <input
          value={form.name}
          onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
          placeholder="e.g. Alex Morgan"
          required
        />
      </label>
      <label>
        <span>Email address</span>
        <input
          type="email"
          value={form.email}
          onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
          placeholder="you@company.com"
          required
        />
      </label>
      <label className="contact-form-full">
        <span>Message</span>
        <textarea
          value={form.message}
          onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
          placeholder="Tell Hridoy about your project or idea..."
          rows={compact ? 3 : 4}
          required
        />
      </label>
      {error && <p className="contact-form-error contact-form-full">{error}</p>}
      <div className="contact-form-actions contact-form-full">
        <button type="submit" className="btn-primary" disabled={sending}>
          <Send size={15} />
          {sending ? "Sending..." : "Send message"}
        </button>
        <a className="btn-ghost" href={`mailto:${profile.email}`}>
          <Mail size={15} />
          Email directly
        </a>
      </div>
    </form>
  );
}

function ContactDetails() {
  const { profile } = useContent();
  const websiteHref = profile.website?.startsWith("http")
    ? profile.website
    : `https://${profile.website}`;

  return (
    <div className="contact-details">
      <div className="contact-person">
        <span className="contact-avatar-ring">
          <img src="/assets/avatar.jpg" alt={profile.name} />
        </span>
        <div>
          <strong>{profile.name}</strong>
          <span>{profile.title}</span>
          <small>
            <i className="online-dot" /> {profile.availability || "Available for new projects"}
          </small>
        </div>
      </div>
      <div className="contact-info-list">
        <a href={`mailto:${profile.email}`}>
          <span>
            <Mail size={16} />
          </span>
          {profile.email}
        </a>
        <div>
          <span>
            <MapPin size={16} />
          </span>
          {profile.location}
        </div>
        <a href={websiteHref} target="_blank" rel="noreferrer">
          <span>
            <Globe size={16} />
          </span>
          {profile.website}
        </a>
      </div>
      <p className="contact-note">
        Usually replies within a few hours. Share a few details about your idea and Hridoy will get
        back to you with next steps.
      </p>
    </div>
  );
}

export function ContactModal({ open, onClose, onSent }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="contact-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Contact Hridoy"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close contact">
          <X size={19} />
        </button>
        <div className="contact-modal-left">
          <div className="modal-kicker">Let’s build something</div>
          <h2>Get in touch</h2>
          <p className="contact-lead">
            Have a project, a role or a wild idea? Send a message and let’s make it real.
          </p>
          <ContactDetails />
        </div>
        <div className="contact-modal-right">
          <ContactForm
            onSent={(form) => {
              onSent?.(form);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
}

const SECTION_ICONS = {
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

const SERVICE_ICONS = [Code2, BrainCircuit, Bot, Network, LayoutDashboard, BriefcaseBusiness];
const SERVICE_ICONS_BY_KEY = {
  code: Code2,
  brain: BrainCircuit,
  bot: Bot,
  network: Network,
  dashboard: LayoutDashboard,
  briefcase: BriefcaseBusiness,
};

function ProjectCard({ project }) {
  const Tag = project.href ? "a" : "article";
  return (
    <Tag
      className="project-tile"
      href={project.href}
      target={project.href ? "_blank" : undefined}
      rel={project.href ? "noreferrer" : undefined}
    >
      <div className="project-tile-visual" style={{ background: project.gradient }}>
        {project.image ? (
          <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
        ) : (
          <span className="project-tile-glyph">{project.glyph}</span>
        )}
        <span className="project-tile-year">{project.badge || project.year}</span>
      </div>
      <div className="project-tile-body">
        <div className="project-tile-top">
          <span>{project.category}</span>
          <ExternalLink size={14} />
        </div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="project-tile-stack">
          {project.stack.map((tech) => (
            <span key={tech}>{tech}</span>
          ))}
        </div>
      </div>
    </Tag>
  );
}

function SettingsToggle({ label, hint, checked, onChange }) {
  return (
    <button type="button" className="settings-row" onClick={onChange} aria-pressed={checked}>
      <span>
        <strong>{label}</strong>
        <small>{hint}</small>
      </span>
      <span className={`toggle ${checked ? "on" : ""}`}>
        <span />
      </span>
    </button>
  );
}

function SectionContent({
  section,
  onAskAI,
  onDownloadResume,
  onNavigateSection,
  onSentContact,
  glowOn,
  onToggleGlow,
  onResetDashboard,
}) {
  const [voiceReplies, setVoiceReplies] = useState(true);
  const [autoPlay, setAutoPlay] = useState(false);
  const [emailDigest, setEmailDigest] = useState(true);
  const { projects, services, skillGroups, profile } = useContent();
  const featured = projects.filter((project) => project.featured);
  const featuredProjects = (featured.length ? featured : projects).slice(0, 4);

  if (section === "portfolio") {
    return (
      <div className="sheet-content">
        <div className="portfolio-hero">
          <div>
            <span className="sheet-pill">
              <span className="online-dot" aria-hidden="true" />
              Available for freelance work
            </span>
            <h3>
              Full-stack products
              <br />
              with <span>real AI/ML value.</span>
            </h3>
            <p>
              CSE graduate building products end-to-end — Laravel &amp; FastAPI backends,
              Vue.js &amp; Next.js frontends, and AI/ML features designed for production.
            </p>
            <div className="sheet-actions">
              <button type="button" className="btn-primary" onClick={() => onAskAI("Show me my portfolio and latest projects")}>
                <Sparkles size={15} />
                Ask Hridoy AI
              </button>
              <a
                className="btn-ghost"
                href="https://hridoyhussain.vercel.app/"
                target="_blank"
                rel="noreferrer"
              >
                Visit live site
                <ExternalLink size={14} />
              </a>
            </div>
            <div className="portfolio-meta">
              <span>
                <MapPin size={13} /> Dhaka, Bangladesh
              </span>
              <span className="portfolio-meta-divider" aria-hidden="true" />
              <button type="button" onClick={onDownloadResume}>
                <Download size={13} /> Download CV
              </button>
            </div>
          </div>
          <a
            className="portfolio-hero-art"
            href="https://hridoyhussain.vercel.app/"
            target="_blank"
            rel="noreferrer"
            aria-label="Open Hridoy Hussain's live portfolio site"
          >
            <img src="/assets/portfolio-thumb.jpg" alt="Hridoy Hussain's portfolio website preview" />
            <span className="portfolio-hero-url">
              <Globe size={12} /> hridoyhussain.vercel.app
            </span>
          </a>
        </div>

        <div className="stat-strip">
          <div>
            <strong>{projects.length}</strong>
            <span>Featured projects</span>
          </div>
          <div>
            <strong>13+</strong>
            <span>ML workflow tabs</span>
          </div>
          <div>
            <strong>B.Sc.</strong>
            <span>CSE · ULAB</span>
          </div>
          <div>
            <strong>Open</strong>
            <span>For freelance</span>
          </div>
        </div>

        <div className="sheet-title-row">
          <h4 className="sheet-subtitle">Featured work</h4>
          <button type="button" className="sheet-more" onClick={() => onNavigateSection("projects")}>
            All {projects.length} projects
            <ArrowRight size={13} />
          </button>
        </div>
        <div className="project-grid two">
          {featuredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        <div className="sheet-banner">
          <div>
            <strong>Have a project in mind?</strong>
            <span>Available for full-stack builds, migrations and AI/ML integration.</span>
          </div>
          <button type="button" className="btn-primary" onClick={() => onNavigateSection("contact")}>
            Let&apos;s talk
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    );
  }

  if (section === "projects") {
    return (
      <div className="sheet-content">
        <div className="sheet-intro-row">
          <p>
            A selection of real products across AI learning, ML tooling, full-stack platforms and
            IoT — each one designed, engineered and shipped end-to-end.
          </p>
          <button type="button" className="btn-ghost small" onClick={() => onAskAI("Show me my portfolio and latest projects")}>
            <Sparkles size={14} />
            Show in chat
          </button>
        </div>
        <div className="project-grid">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    );
  }

  if (section === "skills") {
    return (
      <div className="sheet-content">
        <div className="sheet-intro-row">
          <p>Technologies Hridoy uses every day to design, build and ship complete products.</p>
          <button type="button" className="btn-ghost small" onClick={() => onAskAI("Show me my skills")}>
            <Sparkles size={14} />
            Show in chat
          </button>
        </div>
        <div className="skill-groups">
          {skillGroups.map((group) => (
            <div className="skill-group" key={group.title}>
              <div className="skill-group-head">
                <span className="skill-group-dot" style={{ background: group.color }} />
                <h4>{group.title}</h4>
              </div>
              {group.items.map((item) => (
                <div className="skill-meter" key={item.name}>
                  <div className="skill-meter-head">
                    <span>{item.name}</span>
                    <span>{item.value}%</span>
                  </div>
                  <div className="skill-meter-track">
                    <span
                      className="skill-meter-fill"
                      style={{ width: `${item.value}%`, background: group.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="toolbelt">
          <h4 className="sheet-subtitle">Toolbelt</h4>
          <div className="toolbelt-tags">
            {["Tailwind CSS", "TypeScript", "Node.js", "MySQL", "PostgreSQL", "Docker", "Git", "REST APIs", "LangChain", "OpenAI"].map(
              (tag) => (
                <span key={tag}>{tag}</span>
              )
            )}
          </div>
        </div>
      </div>
    );
  }

  if (section === "resume") {
    return (
      <div className="sheet-content resume-sheet">
        <div className="resume-top">
          <div>
            <h3>{profile.name}</h3>
            <p>{profile.title}</p>
            <div className="resume-meta">
              <span>
                <MapPin size={13} /> {profile.location}
              </span>
              <span>
                <Mail size={13} /> {profile.email}
              </span>
              <span>
                <Globe size={13} /> {profile.website}
              </span>
            </div>
          </div>
          <button type="button" className="btn-primary" onClick={onDownloadResume}>
            <Download size={15} />
            Download Resume
          </button>
        </div>

        <div className="resume-block">
          <h4>Profile</h4>
          <p>
            Full-stack developer and AI engineer building modern web applications, AI solutions and
            digital products. I care about clean architecture, thoughtful design and measurable
            outcomes.
          </p>
        </div>

        <div className="resume-block">
          <h4>Experience</h4>
          <div className="resume-timeline">
            <div>
              <span className="resume-dot" />
              <div>
                <div className="resume-role">
                  <strong>Full-Stack Developer &amp; AI Engineer</strong>
                  <span>2023 — Present</span>
                </div>
                <small>Freelance / Remote</small>
                <ul>
                  <li>Designed and shipped 20+ web and AI products for startups and founders.</li>
                  <li>Built responsive interfaces, scalable APIs and automated data pipelines.</li>
                  <li>Integrated LLM workflows that reduced manual processing time by up to 60%.</li>
                </ul>
              </div>
            </div>
            <div>
              <span className="resume-dot" />
              <div>
                <div className="resume-role">
                  <strong>Web Developer</strong>
                  <span>2021 — 2023</span>
                </div>
                <small>Product Studio</small>
                <ul>
                  <li>Delivered Laravel and Vue.js platforms for clients across commerce and education.</li>
                  <li>Improved Core Web Vitals and accessibility across the product suite.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="resume-grid">
          <div className="resume-block">
            <h4>Core Skills</h4>
            <div className="toolbelt-tags">
              {["React", "Next.js", "Vue.js", "Laravel", "PHP", "Python", "FastAPI", "Java"].map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
          <div className="resume-block">
            <h4>Education</h4>
            <strong className="resume-edu">B.Sc. in Computer Science &amp; Engineering</strong>
            <p className="resume-edu-sub">Focus on software systems and machine learning.</p>
          </div>
        </div>
      </div>
    );
  }

  if (section === "services") {
    return (
      <div className="sheet-content">
        <div className="sheet-intro-row">
          <p>From full-stack products to production AI/ML — here is how Hridoy can help your team.</p>
        </div>
        <div className="service-grid">
          {services.map((service, index) => {
            const Icon =
              SERVICE_ICONS_BY_KEY[service.icon] || SERVICE_ICONS[index % SERVICE_ICONS.length];
            return (
              <article className="service-card" key={service.title}>
                <span className="service-icon">
                  <Icon size={22} />
                </span>
                <span className="service-tag">{service.tag}</span>
                <h3>{service.title}</h3>
                <p>{service.desc}</p>
                <button type="button" onClick={() => onNavigateSection("contact")}>
                  Start a project <ArrowRight size={14} />
                </button>
              </article>
            );
          })}
        </div>
        <div className="sheet-banner">
          <div>
            <strong>Have something else in mind?</strong>
            <span>Tell Hridoy AI what you need and get an instant starting point.</span>
          </div>
          <button type="button" className="btn-primary" onClick={() => onAskAI("What services do you offer?")}>
            <Sparkles size={15} />
            Ask Hridoy AI
          </button>
        </div>
      </div>
    );
  }

  if (section === "blog") {
    return (
      <div className="sheet-content">
        <div className="sheet-intro-row">
          <p>Notes on building AI products, modern full-stack engineering and delightful interfaces.</p>
        </div>
        <div className="article-list">
          {ARTICLES.map((article, index) => (
            <article className="article-card" key={article.title}>
              <div className={`article-number n${index + 1}`}>0{index + 1}</div>
              <div className="article-copy">
                <div className="article-meta">
                  <span className="article-tag">{article.tag}</span>
                  <span>{article.date}</span>
                  <span>
                    <Clock size={12} /> {article.read}
                  </span>
                </div>
                <h3>{article.title}</h3>
                <p>{article.excerpt}</p>
              </div>
              <button type="button" className="article-read" onClick={() => onAskAI(`Tell me about ${article.title}`)}>
                Read <ArrowRight size={14} />
              </button>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (section === "testimonials") {
    return (
      <div className="sheet-content">
        <div className="sheet-intro-row">
          <p>Kind words from founders, product leaders and teams Hridoy has worked with.</p>
        </div>
        <div className="testimonial-grid">
          {TESTIMONIALS.map((item) => (
            <article className="testimonial-card" key={item.name}>
              <Quote size={24} className="testimonial-quote" />
              <p>“{item.quote}”</p>
              <div className="testimonial-person">
                <span className="testimonial-avatar">{item.name.charAt(0)}</span>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </div>
                <div className="testimonial-stars">★★★★★</div>
              </div>
            </article>
          ))}
        </div>
        <div className="stat-strip compact">
          <div>
            <strong>4.9/5</strong>
            <span>Average rating</span>
          </div>
          <div>
            <strong>12</strong>
            <span>Happy clients</span>
          </div>
          <div>
            <strong>100%</strong>
            <span>Would work again</span>
          </div>
        </div>
      </div>
    );
  }

  if (section === "settings") {
    return (
      <div className="sheet-content settings-sheet">
        <div className="settings-group">
          <h4>Appearance</h4>
          <SettingsToggle
            label="Ambient glow effects"
            hint="Soft blue lighting behind panels and portraits."
            checked={glowOn}
            onChange={onToggleGlow}
          />
          <SettingsToggle
            label="Auto-play voice overviews"
            hint="Start the waveform automatically for new AI replies."
            checked={autoPlay}
            onChange={() => setAutoPlay((v) => !v)}
          />
        </div>
        <div className="settings-group">
          <h4>Assistant</h4>
          <SettingsToggle
            label="Voice replies"
            hint="Read AI responses out loud when audio is available."
            checked={voiceReplies}
            onChange={() => setVoiceReplies((v) => !v)}
          />
          <SettingsToggle
            label="Email digest"
            hint="Weekly summary of learning progress and completed goals."
            checked={emailDigest}
            onChange={() => setEmailDigest((v) => !v)}
          />
        </div>
        <div className="settings-group">
          <h4>Workspace</h4>
          <div className="settings-action-row">
            <div>
              <strong>Reset dashboard</strong>
              <small>Restore the default conversation and today’s goals.</small>
            </div>
            <button type="button" className="btn-ghost small" onClick={onResetDashboard}>
              Reset
            </button>
          </div>
        </div>
        <div className="settings-about">
          <div className="settings-about-icon">
            <Sun size={19} />
          </div>
          <div>
            <strong>Hridoy AI Dashboard</strong>
            <span>Version 2.4 · Built with Next.js · Designed for focus and flow.</span>
          </div>
        </div>
      </div>
    );
  }

  if (section === "contact") {
    return (
      <div className="sheet-content contact-sheet">
        <div className="contact-sheet-info">
          <ContactDetails />
        </div>
        <div className="contact-sheet-form">
          <ContactForm compact onSent={onSentContact} />
        </div>
      </div>
    );
  }

  return null;
}

export function SectionSheet({
  section,
  onClose,
  onAskAI,
  onDownloadResume,
  onNavigateSection,
  onSentContact,
  glowOn,
  onToggleGlow,
  onResetDashboard,
}) {
  const sheetBodyRef = useRef(null);

  useEffect(() => {
    if (!section) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [section, onClose]);

  useEffect(() => {
    sheetBodyRef.current?.scrollTo({ top: 0 });
  }, [section]);

  if (!section) return null;
  const item = NAV_ITEMS.find((nav) => nav.id === section);
  const Icon = SECTION_ICONS[section] || Sparkles;

  return (
    <div className="sheet-backdrop" onMouseDown={onClose}>
      <div
        className={`section-sheet sheet-${section}`}
        role="dialog"
        aria-modal="true"
        aria-label={item?.label || "Section"}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="sheet-head">
          <div className="sheet-head-left">
            <span className="sheet-head-icon">
              <Icon size={21} />
            </span>
            <div>
              <div className="sheet-kicker">Hridoy AI · Workspace</div>
              <h2>{item?.label}</h2>
            </div>
          </div>
          <button type="button" className="modal-close static" onClick={onClose} aria-label="Close panel">
            <X size={19} />
          </button>
        </div>

        <div className="sheet-body" ref={sheetBodyRef}>
          <SectionContent
            section={section}
            onAskAI={onAskAI}
            onDownloadResume={onDownloadResume}
            onNavigateSection={onNavigateSection}
            onSentContact={onSentContact}
            glowOn={glowOn}
            onToggleGlow={onToggleGlow}
            onResetDashboard={onResetDashboard}
          />
        </div>
      </div>
    </div>
  );
}
