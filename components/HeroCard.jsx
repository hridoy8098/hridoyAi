"use client";

import { HERO_TOPICS } from "@/lib/data";

function VerifiedBadge() {
  return (
    <span className="verified-badge" aria-label="Verified">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path
          fill="#1d7bff"
          d="M16 1.6l3.5 1.9 3.9-.4 2 3.3 3.4 2-.4 3.9 1.9 3.5-1.9 3.5.4 3.9-3.4 2-2 3.3-3.9-.4-3.5 1.9-3.5-1.9-3.9.4-2-3.3-3.4-2 .4-3.9L1.6 16l1.9-3.7-.4-3.9 3.4-2 2-3.3 3.9.4L16 1.6z"
        />
        <path
          d="M10.2 16.2l3.8 3.8 7.8-7.8"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export default function HeroCard({ onTopicClick }) {
  return (
    <section className="hero-card" aria-labelledby="hero-title">
      <svg
        className="hero-card-outline"
        viewBox="0 0 590 218"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="heroFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#06204f" stopOpacity="0.96" />
            <stop offset="0.48" stopColor="#04173f" stopOpacity="0.97" />
            <stop offset="1" stopColor="#031236" stopOpacity="0.98" />
          </linearGradient>
          <radialGradient id="heroGlowBlue" cx="0.76" cy="0.48" r="0.46">
            <stop offset="0" stopColor="#0b52d9" stopOpacity="0.34" />
            <stop offset="0.55" stopColor="#0a3aa5" stopOpacity="0.1" />
            <stop offset="1" stopColor="#0a3aa5" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="heroBorder" x1="0" y1="0" x2="590" y2="218" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#1d7cff" />
            <stop offset="0.24" stopColor="#1558dd" />
            <stop offset="0.52" stopColor="#0d3c9f" />
            <stop offset="0.76" stopColor="#1a64ee" />
            <stop offset="1" stopColor="#2a8cff" />
          </linearGradient>
          <linearGradient id="heroTopEdge" x1="0" y1="0" x2="590" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#55b6ff" stopOpacity="0.7" />
            <stop offset="0.35" stopColor="#2b7fff" stopOpacity="0.22" />
            <stop offset="0.8" stopColor="#2b7fff" stopOpacity="0.34" />
            <stop offset="1" stopColor="#6dc6ff" stopOpacity="0.6" />
          </linearGradient>
          <filter id="heroGlow" x="-10%" y="-20%" width="120%" height="150%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M27 1 H333 C359 1 370 13 387 28 C405 44 426 47 460 47 H561 C576 47 589 59 589 75 V192 C589 207 577 218 561 218 H28 C13 218 1 206 1 191 V27 C1 12 12 1 27 1 Z"
          fill="url(#heroFill)"
        />
        <path
          d="M27 1 H333 C359 1 370 13 387 28 C405 44 426 47 460 47 H561 C576 47 589 59 589 75 V192 C589 207 577 218 561 218 H28 C13 218 1 206 1 191 V27 C1 12 12 1 27 1 Z"
          fill="url(#heroGlowBlue)"
        />
        <path
          d="M27 1 H333 C359 1 370 13 387 28 C405 44 426 47 460 47 H561 C576 47 589 59 589 75 V192 C589 207 577 218 561 218 H28 C13 218 1 206 1 191 V27 C1 12 12 1 27 1 Z"
          fill="none"
          stroke="url(#heroBorder)"
          strokeWidth="1.6"
          filter="url(#heroGlow)"
          opacity="0.92"
        />
        <path
          d="M27 1 H333 C359 1 370 13 387 28 C405 44 426 47 460 47 H561 C576 47 589 59 589 75 V192 C589 207 577 218 561 218 H28 C13 218 1 206 1 191 V27 C1 12 12 1 27 1 Z"
          fill="none"
          stroke="url(#heroBorder)"
          strokeWidth="1.25"
        />
        <path
          d="M29 2 H330"
          stroke="url(#heroTopEdge)"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
      </svg>

      <div className="hero-lines" aria-hidden="true" />

      <div className="hero-content">
        <div className="hero-status">
          <span className="hero-status-dot" />
          <span>AI Assistant Online</span>
        </div>

        <h1 className="hero-title" id="hero-title">
          Hi! I’m Hridoy AI
          <VerifiedBadge />
        </h1>

        <p className="hero-subtitle">Your Personal AI Learning &amp; Development Assistant</p>
        <p className="hero-ask">Ask me anything about:</p>

        <div className="hero-chips">
          {HERO_TOPICS.map((topic) => (
            <button
              key={topic.label}
              type="button"
              className="hero-chip"
              onClick={() => onTopicClick(topic.prompt)}
            >
              {topic.label}
            </button>
          ))}
        </div>
      </div>

      <img
        className="hero-brain"
        src="/assets/brain.png"
        alt=""
        width="176"
        height="122"
        draggable="false"
      />
    </section>
  );
}
