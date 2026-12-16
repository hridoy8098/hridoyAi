"use client";

import { useEffect } from "react";
import { Inbox, Loader2, X } from "lucide-react";

export function AdminModal({
  title,
  subtitle,
  onClose,
  children,
  footer,
  wide = false,
  busy = false,
  icon,
}) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [busy, onClose]);

  return (
    <div
      className="admin-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className={`admin-modal ${wide ? "is-wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="admin-modal-head">
          <div className="admin-modal-heading">
            {icon && <span className="admin-modal-icon">{icon}</span>}
            <div>
              <h2>{title}</h2>
              {subtitle && <p>{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            className="admin-icon-btn"
            onClick={onClose}
            aria-label="Close dialog"
            disabled={busy}
          >
            <X size={18} />
          </button>
        </header>
        <div className="admin-modal-body">{children}</div>
        {footer && <footer className="admin-modal-foot">{footer}</footer>}
      </div>
    </div>
  );
}

export function Field({ label, hint, full = false, children, className = "" }) {
  return (
    <label className={`admin-field ${full ? "is-full" : ""} ${className}`}>
      <span className="admin-field-label">{label}</span>
      {children}
      {hint && <small className="admin-field-hint">{hint}</small>}
    </label>
  );
}

export function Toggle({ checked, onChange, label, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      className={`admin-switch ${checked ? "is-on" : ""}`}
      onClick={onChange}
      disabled={disabled}
    >
      <span className="admin-switch-track">
        <span className="admin-switch-thumb" />
      </span>
      <span>{label}</span>
    </button>
  );
}

export function StatusPill({ active, onClick, activeLabel = "Live", inactiveLabel = "Draft" }) {
  const Tag = onClick ? "button" : "span";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`admin-status ${active ? "is-live" : "is-draft"} ${onClick ? "is-clickable" : ""}`}
    >
      <span className="admin-status-dot" />
      {active ? activeLabel : inactiveLabel}
    </Tag>
  );
}

export function AdminEmpty({ title, text, action, icon }) {
  return (
    <div className="admin-empty">
      <span className="admin-empty-icon">{icon || <Inbox size={22} />}</span>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function SaveButton({ saving, label = "Save changes", form }) {
  return (
    <button type="submit" form={form} className="admin-btn admin-btn-primary" disabled={saving}>
      {saving ? <Loader2 size={16} className="admin-spin" /> : null}
      {saving ? "Saving..." : label}
    </button>
  );
}
