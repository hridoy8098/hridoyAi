"use client";

export default function SettingsToggle({ label, hint, checked, onChange }) {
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