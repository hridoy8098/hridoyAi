"use client";

import { useState } from "react";
import { useContent } from "@/components/ContentContext";
import { Send, Mail } from "lucide-react";

interface ContactFormProps {
  onSent?: (form: { name: string; email: string; message: string }) => void;
  compact?: boolean;
}

export default function ContactForm({ onSent, compact = false }: ContactFormProps) {
  const { profile } = useContent();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;

    setSending(true);
    setError("");
    setSuccess(false);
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
      setSuccess(true);
      setForm({ name: "", email: "", message: "" });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not send your message right now.");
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
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          placeholder="e.g. Alex Morgan"
          required
          disabled={sending}
        />
      </label>
      <label>
        <span>Email address</span>
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          placeholder="you@company.com"
          required
          disabled={sending}
        />
      </label>
      <label className="contact-form-full">
        <span>Message</span>
        <textarea
          value={form.message}
          onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
          placeholder="Tell Hridoy about your project or idea..."
          rows={compact ? 3 : 4}
          required
          disabled={sending}
        />
      </label>
      {error && <p className="contact-form-error contact-form-full">{error}</p>}
      {success && <p className="contact-form-success contact-form-full">Message sent successfully! Hridoy will get back to you soon.</p>}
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