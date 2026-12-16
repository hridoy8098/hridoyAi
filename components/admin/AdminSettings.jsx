"use client";

import { useState } from "react";
import {
  AlignLeft,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  RotateCcw,
  Save,
  UserRound,
  Youtube,
} from "lucide-react";
import { Field } from "./ui";

const EMPTY = {
  profile_name: "",
  profile_title: "",
  profile_email: "",
  profile_location: "",
  profile_website: "",
  profile_bio: "",
  profile_about: "",
  social_github: "",
  social_linkedin: "",
  social_youtube: "",
  availability: "",
};

export default function AdminSettings({ settings, onSave, saving }) {
  const [form, setForm] = useState(() => ({ ...EMPTY, ...settings }));

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const submit = async (event) => {
    event.preventDefault();
    await onSave(form);
  };

  return (
    <div className="admin-settings-layout">
      <form id="admin-settings-form" className="admin-settings-form" onSubmit={submit}>
        <section className="admin-panel">
          <header className="admin-panel-head">
            <div>
              <h2>
                <UserRound size={17} />
                Profile details
              </h2>
              <p>These values appear across the portfolio, resume panel and contact card.</p>
            </div>
          </header>

          <div className="admin-form-grid">
            <Field label="Full name">
              <input
                value={form.profile_name}
                onChange={(event) => set("profile_name", event.target.value)}
                placeholder="Hridoy Hussain"
                maxLength={500}
              />
            </Field>
            <Field label="Professional title">
              <input
                value={form.profile_title}
                onChange={(event) => set("profile_title", event.target.value)}
                placeholder="Full-Stack Developer & AI/ML Engineer"
                maxLength={500}
              />
            </Field>
            <Field label="Email address">
              <input
                type="email"
                value={form.profile_email}
                onChange={(event) => set("profile_email", event.target.value)}
                placeholder="hello@hridoyhussain.dev"
                maxLength={500}
              />
            </Field>
            <Field label="Location">
              <input
                value={form.profile_location}
                onChange={(event) => set("profile_location", event.target.value)}
                placeholder="Dhaka, Bangladesh"
                maxLength={500}
              />
            </Field>
            <Field label="Website" hint="The protocol is optional.">
              <input
                value={form.profile_website}
                onChange={(event) => set("profile_website", event.target.value)}
                placeholder="hridoyhussain.vercel.app"
                maxLength={500}
              />
            </Field>
            <Field label="Availability">
              <input
                value={form.availability}
                onChange={(event) => set("availability", event.target.value)}
                placeholder="Available for freelance work"
                maxLength={500}
              />
            </Field>
          </div>
        </section>

        <section className="admin-panel">
          <header className="admin-panel-head">
            <div>
              <h2>
                <AlignLeft size={17} />
                Bio &amp; about
              </h2>
              <p>Short intros shown in the portfolio and contact panels.</p>
            </div>
          </header>

          <div className="admin-form-grid">
            <Field label="Short bio" full hint="One or two lines describing what you do.">
              <textarea
                value={form.profile_bio}
                onChange={(event) => set("profile_bio", event.target.value)}
                placeholder="A CSE graduate specializing in full-stack development and AI/ML integration..."
                rows={3}
                maxLength={5000}
              />
            </Field>
            <Field label="About paragraph" full hint="Used in the resume and profile sections.">
              <textarea
                value={form.profile_about}
                onChange={(event) => set("profile_about", event.target.value)}
                placeholder="I build complete products end-to-end..."
                rows={4}
                maxLength={5000}
              />
            </Field>
          </div>
        </section>

        <section className="admin-panel">
          <header className="admin-panel-head">
            <div>
              <h2>
                <Globe size={17} />
                Social links
              </h2>
              <p>Used by the sidebar quick links and contact details.</p>
            </div>
          </header>

          <div className="admin-form-grid">
            <Field label="GitHub">
              <div className="admin-input-icon">
                <Github size={16} />
                <input
                  type="url"
                  value={form.social_github}
                  onChange={(event) => set("social_github", event.target.value)}
                  placeholder="https://github.com/hridoy8098"
                  maxLength={500}
                />
              </div>
            </Field>
            <Field label="LinkedIn">
              <div className="admin-input-icon">
                <Linkedin size={16} />
                <input
                  type="url"
                  value={form.social_linkedin}
                  onChange={(event) => set("social_linkedin", event.target.value)}
                  placeholder="https://linkedin.com/in/..."
                  maxLength={500}
                />
              </div>
            </Field>
            <Field label="YouTube" full>
              <div className="admin-input-icon">
                <Youtube size={16} />
                <input
                  type="url"
                  value={form.social_youtube}
                  onChange={(event) => set("social_youtube", event.target.value)}
                  placeholder="https://www.youtube.com/"
                  maxLength={500}
                />
              </div>
            </Field>
          </div>
        </section>

        <div className="admin-settings-actions">
          <button
            type="button"
            className="admin-btn admin-btn-ghost"
            onClick={() => setForm({ ...EMPTY, ...settings })}
            disabled={saving}
          >
            <RotateCcw size={15} />
            Reset
          </button>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            {saving ? <Loader2 size={16} className="admin-spin" /> : <Save size={16} />}
            {saving ? "Saving..." : "Save settings"}
          </button>
        </div>
      </form>

      <aside className="admin-settings-preview">
        <div className="admin-panel">
          <header className="admin-panel-head">
            <div>
              <h2>Live preview</h2>
              <p>How your profile card will read.</p>
            </div>
          </header>

          <div className="admin-profile-snapshot">
            <span className="admin-profile-avatar">
              <img src="/assets/avatar.jpg" alt="" />
              <i />
            </span>
            <strong>{form.profile_name || "Your name"}</strong>
            <span className="admin-profile-title">
              {form.profile_title || "Your professional title"}
            </span>
            <div className="admin-profile-meta">
              <span>
                <Mail size={13} /> {form.profile_email || "you@example.com"}
              </span>
              <span>
                <MapPin size={13} /> {form.profile_location || "Your location"}
              </span>
              <span>
                <Globe size={13} /> {form.profile_website || "your-website.com"}
              </span>
            </div>
            <span className="admin-availability">
              <i />
              {form.availability || "Available for new projects"}
            </span>
            <a
              className="admin-btn admin-btn-ghost admin-btn-block"
              href={
                form.profile_website?.startsWith("http")
                  ? form.profile_website
                  : `https://${form.profile_website || "hridoyhussain.vercel.app"}`
              }
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={15} />
              Open live portfolio
            </a>
          </div>

          <div className="admin-preview-note">
            Changes are saved to MySQL and appear on the public portfolio immediately.
          </div>
        </div>
      </aside>
    </div>
  );
}
