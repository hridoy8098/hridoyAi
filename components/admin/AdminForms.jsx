"use client";

import { useState } from "react";
import {
  BrainCircuit,
  BriefcaseBusiness,
  Code2,
  Image as ImageIcon,
  LayoutDashboard,
  Loader2,
  Network,
  Bot,
  Plus,
  Save,
  Sparkles,
} from "lucide-react";
import { AdminModal, Field, Toggle } from "./ui";

const SERVICE_ICON_OPTIONS = [
  { value: "code", label: "Web / Code" },
  { value: "brain", label: "AI / ML" },
  { value: "bot", label: "Automation bot" },
  { value: "network", label: "API / Network" },
  { value: "dashboard", label: "Dashboard" },
  { value: "briefcase", label: "Freelance / Work" },
];

function FormActions({ onClose, saving, formId, label }) {
  return (
    <>
      <button type="button" className="admin-btn admin-btn-ghost" onClick={onClose} disabled={saving}>
        Cancel
      </button>
      <button type="submit" form={formId} className="admin-btn admin-btn-primary" disabled={saving}>
        {saving ? <Loader2 size={16} className="admin-spin" /> : <Save size={16} />}
        {saving ? "Saving..." : label}
      </button>
    </>
  );
}

export function ProjectForm({ item, onClose, onSave, saving }) {
  const [form, setForm] = useState({
    title: item?.title || "",
    category: item?.category || "",
    description: item?.description || "",
    stack: item?.stack || "",
    badge: item?.badge || "",
    image: item?.image || "",
    href: item?.href || "",
    featured: item?.featured ?? 1,
    published: item?.published ?? 1,
    sort_order: item?.sort_order ?? 0,
  });

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const submit = async (event) => {
    event.preventDefault();
    await onSave({
      ...form,
      sort_order: Number(form.sort_order) || 0,
      featured: form.featured ? 1 : 0,
      published: form.published ? 1 : 0,
    });
  };

  return (
    <AdminModal
      title={item ? "Edit project" : "New project"}
      subtitle={item ? `Updating “${item.title}”` : "Add a case study to the portfolio."}
      onClose={onClose}
      busy={saving}
      icon={<Sparkles size={18} />}
      wide
      footer={<FormActions onClose={onClose} saving={saving} formId="admin-project-form" label={item ? "Save project" : "Create project"} />}
    >
      <form id="admin-project-form" className="admin-form" onSubmit={submit}>
        <div className="admin-form-grid">
          <Field label="Project title" hint="Shown on the portfolio card.">
            <input
              value={form.title}
              onChange={(event) => set("title", event.target.value)}
              placeholder="e.g. Atlas Learn (EduAmy)"
              maxLength={190}
              required
            />
          </Field>
          <Field label="Category">
            <input
              value={form.category}
              onChange={(event) => set("category", event.target.value)}
              placeholder="e.g. AI Learning Platform"
              maxLength={120}
            />
          </Field>

          <Field label="Description" full hint="A short, concrete summary of what the project does.">
            <textarea
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              placeholder="Describe the problem, the build and the outcome..."
              rows={4}
              required
            />
          </Field>

          <Field label="Tech stack" full hint="Separate technologies with commas.">
            <input
              value={form.stack}
              onChange={(event) => set("stack", event.target.value)}
              placeholder="FastAPI, Python, Vue.js, MySQL"
              maxLength={255}
            />
          </Field>

          <Field label="Badge">
            <input
              value={form.badge}
              onChange={(event) => set("badge", event.target.value)}
              placeholder="Ongoing, Capstone, 13+ tabs..."
              maxLength={60}
            />
          </Field>
          <Field label="Sort order" hint="Lower numbers appear first.">
            <input
              type="number"
              value={form.sort_order}
              onChange={(event) => set("sort_order", event.target.value)}
            />
          </Field>

          <Field label="Cover image URL" full hint="Use a path like /assets/project-atlas.jpg or an external image URL.">
            <div className="admin-input-icon">
              <ImageIcon size={16} />
              <input
                value={form.image}
                onChange={(event) => set("image", event.target.value)}
                placeholder="/assets/project-atlas.jpg"
                maxLength={255}
              />
            </div>
          </Field>

          {form.image && (
            <div className="admin-image-preview is-full">
              <img src={form.image} alt="Project cover preview" />
              <span>Cover preview</span>
            </div>
          )}

          <Field label="Case study URL" full hint="Cards with a URL open the live case study in a new tab.">
            <input
              value={form.href}
              onChange={(event) => set("href", event.target.value)}
              placeholder="https://hridoyhussain.vercel.app/projects/atlas-learn"
              maxLength={255}
              type="url"
            />
          </Field>

          <div className="admin-toggle-row is-full">
            <Toggle
              checked={Boolean(form.published)}
              onChange={() => set("published", form.published ? 0 : 1)}
              label="Published"
            />
            <Toggle
              checked={Boolean(form.featured)}
              onChange={() => set("featured", form.featured ? 0 : 1)}
              label="Featured on portfolio"
            />
          </div>
        </div>
      </form>
    </AdminModal>
  );
}

export function ServiceForm({ item, onClose, onSave, saving }) {
  const [form, setForm] = useState({
    title: item?.title || "",
    tag: item?.tag || "",
    description: item?.description || "",
    icon: item?.icon || "code",
    published: item?.published ?? 1,
    sort_order: item?.sort_order ?? 0,
  });

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const submit = async (event) => {
    event.preventDefault();
    await onSave({
      ...form,
      sort_order: Number(form.sort_order) || 0,
      published: form.published ? 1 : 0,
    });
  };

  return (
    <AdminModal
      title={item ? "Edit service" : "New service"}
      subtitle={item ? `Updating “${item.title}”` : "Add an offer to the services panel."}
      onClose={onClose}
      busy={saving}
      icon={<BriefcaseBusiness size={18} />}
      footer={
        <FormActions onClose={onClose} saving={saving} formId="admin-service-form" label={item ? "Save service" : "Create service"} />
      }
    >
      <form id="admin-service-form" className="admin-form" onSubmit={submit}>
        <div className="admin-form-grid">
          <Field label="Service title">
            <input
              value={form.title}
              onChange={(event) => set("title", event.target.value)}
              placeholder="e.g. AI/ML Integration"
              maxLength={160}
              required
            />
          </Field>
          <Field label="Tag">
            <input
              value={form.tag}
              onChange={(event) => set("tag", event.target.value)}
              placeholder="AI / ML"
              maxLength={80}
            />
          </Field>

          <Field label="Description" full>
            <textarea
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              placeholder="What the service includes and who it is for..."
              rows={4}
              required
            />
          </Field>

          <Field label="Icon">
            <select value={form.icon} onChange={(event) => set("icon", event.target.value)}>
              {SERVICE_ICON_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Sort order" hint="Lower numbers appear first.">
            <input
              type="number"
              value={form.sort_order}
              onChange={(event) => set("sort_order", event.target.value)}
            />
          </Field>

          <div className="admin-service-preview is-full">
            <span className={`admin-service-preview-icon icon-${form.icon}`}>
              {form.icon === "brain" ? (
                <BrainCircuit size={20} />
              ) : form.icon === "bot" ? (
                <Bot size={20} />
              ) : form.icon === "network" ? (
                <Network size={20} />
              ) : form.icon === "dashboard" ? (
                <LayoutDashboard size={20} />
              ) : form.icon === "briefcase" ? (
                <BriefcaseBusiness size={20} />
              ) : (
                <Code2 size={20} />
              )}
            </span>
            <div>
              <strong>{form.title || "Service title"}</strong>
              <small>{form.tag || "Tag"} · live preview</small>
            </div>
          </div>

          <div className="admin-toggle-row is-full">
            <Toggle
              checked={Boolean(form.published)}
              onChange={() => set("published", form.published ? 0 : 1)}
              label="Published"
            />
          </div>
        </div>
      </form>
    </AdminModal>
  );
}

export function SkillForm({ item, onClose, onSave, saving }) {
  const [form, setForm] = useState({
    name: item?.name || "",
    group_name: item?.group_name || "Frontend",
    value: item?.value ?? 80,
    published: item?.published ?? 1,
    sort_order: item?.sort_order ?? 0,
  });

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const submit = async (event) => {
    event.preventDefault();
    await onSave({
      ...form,
      value: Math.min(100, Math.max(0, Number(form.value) || 0)),
      sort_order: Number(form.sort_order) || 0,
      published: form.published ? 1 : 0,
    });
  };

  return (
    <AdminModal
      title={item ? "Edit skill" : "New skill"}
      subtitle={item ? `Updating “${item.name}”` : "Add a skill and set its proficiency."}
      onClose={onClose}
      busy={saving}
      icon={<Plus size={18} />}
      footer={
        <FormActions onClose={onClose} saving={saving} formId="admin-skill-form" label={item ? "Save skill" : "Create skill"} />
      }
    >
      <form id="admin-skill-form" className="admin-form" onSubmit={submit}>
        <div className="admin-form-grid">
          <Field label="Skill name">
            <input
              value={form.name}
              onChange={(event) => set("name", event.target.value)}
              placeholder="e.g. Computer Vision"
              maxLength={120}
              required
            />
          </Field>
          <Field label="Group" hint="Pick an existing group or type a new one.">
            <input
              list="admin-skill-groups"
              value={form.group_name}
              onChange={(event) => set("group_name", event.target.value)}
              placeholder="Backend, Frontend, AI/ML, Tools..."
              maxLength={80}
            />
            <datalist id="admin-skill-groups">
              <option value="Backend" />
              <option value="Frontend" />
              <option value="AI/ML" />
              <option value="Tools" />
            </datalist>
          </Field>

          <Field label={`Proficiency — ${form.value}%`} full>
            <div className="admin-range-row">
              <input
                type="range"
                min="0"
                max="100"
                value={form.value}
                onChange={(event) => set("value", event.target.value)}
              />
              <input
                type="number"
                min="0"
                max="100"
                value={form.value}
                onChange={(event) => set("value", event.target.value)}
                className="admin-range-number"
              />
            </div>
          </Field>

          <div className="admin-skill-preview is-full">
            <div className="admin-skill-preview-head">
              <strong>{form.name || "Skill name"}</strong>
              <span>{form.value}%</span>
            </div>
            <div className="admin-bar">
              <span style={{ width: `${form.value}%` }} />
            </div>
          </div>

          <Field label="Sort order" hint="Lower numbers appear first.">
            <input
              type="number"
              value={form.sort_order}
              onChange={(event) => set("sort_order", event.target.value)}
            />
          </Field>

          <div className="admin-toggle-row is-full">
            <Toggle
              checked={Boolean(form.published)}
              onChange={() => set("published", form.published ? 0 : 1)}
              label="Published"
            />
          </div>
        </div>
      </form>
    </AdminModal>
  );
}
