"use client";

import { useState } from "react";
import { Sun } from "lucide-react";
import SettingsToggle from "@/components/ui/SettingsToggle";

export default function SettingsPage({ glowOn, onToggleGlow, onResetDashboard }) {
  const [voiceReplies, setVoiceReplies] = useState(true);
  const [autoPlay, setAutoPlay] = useState(false);
  const [emailDigest, setEmailDigest] = useState(true);

  return (
    <div className="sheet-content settings-sheet settings-page">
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
            <small>Restore the default conversation and today's goals.</small>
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