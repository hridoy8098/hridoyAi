"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Could not sign in.");
      }
      window.location.assign("/admin");
    } catch (loginError) {
      setError(loginError.message || "Could not sign in.");
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-shell">
      <div className="admin-login-glow admin-login-glow-a" />
      <div className="admin-login-glow admin-login-glow-b" />

      <div className="admin-login-card">
        <section className="admin-login-intro">
          <div className="admin-brand">
            <span className="admin-brand-mark">
              <Sparkles size={18} />
            </span>
            <span>
              <strong>Hridoy AI</strong>
              <small>Portfolio control room</small>
            </span>
          </div>

          <div className="admin-login-copy">
            <span className="admin-eyebrow">
              <ShieldCheck size={14} />
              Admin access
            </span>
            <h1>
              Run your portfolio,
              <br />
              <span>end to end.</span>
            </h1>
            <p>
              Publish projects, edit services and skills, read client messages, and keep every
              public page in sync with your MySQL database.
            </p>
          </div>

          <ul className="admin-login-points">
            <li>
              <span>01</span> Manage projects, services and skills
            </li>
            <li>
              <span>02</span> Read every portfolio inquiry in one inbox
            </li>
            <li>
              <span>03</span> Update your profile without touching code
            </li>
          </ul>
        </section>

        <section className="admin-login-form-panel">
          <div className="admin-login-form-head">
            <span className="admin-eyebrow">Welcome back</span>
            <h2>Sign in to admin</h2>
            <p>Use the credentials from your local .env.local file.</p>
          </div>

          <form className="admin-login-form" onSubmit={submit}>
            <label className="admin-field">
              <span>Email address</span>
              <div className="admin-input-icon">
                <Mail size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@hridoyai.local"
                  autoComplete="username"
                  required
                />
              </div>
            </label>

            <label className="admin-field">
              <span>Password</span>
              <div className="admin-input-icon">
                <LockKeyhole size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your admin password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="admin-input-action"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {error && <p className="admin-form-error">{error}</p>}

            <button type="submit" className="admin-btn admin-btn-primary admin-login-submit" disabled={loading}>
              {loading ? <Loader2 size={16} className="admin-spin" /> : <LockKeyhole size={16} />}
              {loading ? "Signing in..." : "Sign in to dashboard"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="admin-login-foot">
            <p>
              First time here? Run <code>npm run db:setup</code> to create the database and seed
              your admin account.
            </p>
            <Link href="/" className="admin-back-link">
              <ArrowLeft size={14} />
              Back to portfolio
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
