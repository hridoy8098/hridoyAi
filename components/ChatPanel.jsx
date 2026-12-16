"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  Sparkles,
  ArrowRight,
  ThumbsUp,
  ThumbsDown,
  Copy,
  RefreshCw,
  MoreHorizontal,
  Play,
  Pause,
  CheckCheck,
  BarChart3,
  Download,
  Mail,
  MapPin,
  FileText,
} from "lucide-react";
import TechIcon from "@/components/TechIcon";
import { useContent } from "@/components/ContentContext";
import { TECH_SKILLS } from "@/lib/data";

function makeWaveform() {
  const heights = [];
  let seed = 7;
  for (let i = 0; i < 60; i += 1) {
    seed = (seed * 9301 + 49297) % 233280;
    const rand = seed / 233280;
    const centerEnvelope = Math.exp(-Math.pow((i - 29) / 21, 2) * 2.1);
    const spike = Math.sin(i * 1.37) * 0.26 + 0.74;
    const base = 2.6 + centerEnvelope * 17 * spike + rand * 5.2 * (0.35 + centerEnvelope);
    heights.push(Math.max(3, Math.min(26, Math.round(base))));
  }
  return heights;
}

const WAVE_BARS = makeWaveform();

function AudioPlayer({ messageId, playing, elapsed, duration, onToggle }) {
  const fraction = Math.min(1, elapsed / duration);
  const remaining = Math.max(0, Math.ceil(duration - elapsed));
  const timeLabel = `0:${String(remaining).padStart(2, "0")}`;

  return (
    <div className={`audio-player ${playing ? "is-playing" : ""}`}>
      <button
        type="button"
        className="audio-play"
        onClick={() => onToggle(messageId)}
        aria-label={playing ? "Pause voice overview" : "Play voice overview"}
      >
        {playing ? (
          <Pause size={15} fill="#ffffff" strokeWidth={0} />
        ) : (
          <Play size={15} fill="#ffffff" strokeWidth={0} className="audio-play-icon" />
        )}
      </button>

      <div className="waveform" aria-hidden="true">
        {WAVE_BARS.map((h, index) => {
          const barFraction = (index + 0.5) / WAVE_BARS.length;
          const played = barFraction <= fraction;
          return (
            <span
              key={index}
              className={`wave-bar ${played ? "played" : ""}`}
              style={{
                height: `${playing && played ? Math.max(3, h + ((index % 3) - 1) * 2) : h}px`,
                animationDelay: `${(index % 9) * 55}ms`,
              }}
            />
          );
        })}
      </div>

      <span className="audio-duration">{timeLabel}</span>
    </div>
  );
}

function PortfolioWidget({ text, onViewPortfolio }) {
  const { profile } = useContent();
  return (
    <>
      <p className="ai-text">{text}</p>
      <div className="portfolio-card">
        <div className="portfolio-thumb-wrap">
          <img
            src="/assets/portfolio-thumb.jpg"
            alt="Hridoy Hussain portfolio displayed on a laptop"
            className="portfolio-thumb"
          />
        </div>
        <div className="portfolio-info">
          <h3>{profile.name}</h3>
          <div className="portfolio-role">{profile.title}</div>
          <p className="portfolio-bio">
            I build modern web applications,
            <br />
            AI solutions and digital products.
          </p>
          <button type="button" className="portfolio-cta" onClick={onViewPortfolio}>
            View Portfolio
            <ArrowRight size={15} strokeWidth={2.4} />
          </button>
        </div>
      </div>
      <div className="skills-heading">
        <BarChart3 size={16} strokeWidth={2.3} />
        <span>My Skills</span>
      </div>
      <div className="skill-chips">
        {TECH_SKILLS.map((skill) => (
          <span className="skill-chip" key={skill.name}>
            <span className="skill-chip-icon">
              <TechIcon name={skill.name} size={16} />
            </span>
            {skill.name}
          </span>
        ))}
      </div>
    </>
  );
}

function SkillsWidget({ text }) {
  return (
    <>
      <p className="ai-text">{text}</p>
      <div className="skills-heading skills-heading-inline">
        <BarChart3 size={16} strokeWidth={2.3} />
        <span>My Skills</span>
      </div>
      <div className="skill-chips">
        {TECH_SKILLS.map((skill) => (
          <span className="skill-chip" key={skill.name}>
            <span className="skill-chip-icon">
              <TechIcon name={skill.name} size={16} />
            </span>
            {skill.name}
          </span>
        ))}
      </div>
    </>
  );
}

function ResumeWidget({ text, onDownloadResume }) {
  const { profile } = useContent();
  return (
    <>
      <p className="ai-text">{text}</p>
      <div className="mini-card resume-mini">
        <span className="mini-card-icon">
          <FileText size={21} />
        </span>
        <div className="mini-card-copy">
          <strong>{profile.name} — Resume</strong>
          <span>{profile.title}</span>
        </div>
        <button type="button" className="mini-card-btn" onClick={onDownloadResume}>
          <Download size={14} />
          Download
        </button>
      </div>
    </>
  );
}

function ContactWidget({ text, onContact }) {
  const { profile } = useContent();
  return (
    <>
      <p className="ai-text">{text}</p>
      <div className="mini-card contact-mini">
        <span className="mini-card-icon">
          <Mail size={20} />
        </span>
        <div className="mini-card-copy">
          <strong>{profile.email}</strong>
          <span>
            <MapPin size={12} /> {profile.location} · {profile.availability}
          </span>
        </div>
        <button type="button" className="mini-card-btn" onClick={onContact}>
          Contact Me
        </button>
      </div>
    </>
  );
}

function TopicWidget({ text, topic }) {
  return (
    <>
      <p className="ai-text">{text}</p>
      {topic && (
        <div className="topic-meter">
          <div className="topic-meter-head">
            <span>{topic.name}</span>
            <span style={{ color: topic.color }}>{topic.value}%</span>
          </div>
          <div className="topic-meter-track">
            <span
              className="topic-meter-fill"
              style={{ width: `${topic.value}%`, background: topic.color }}
            />
          </div>
        </div>
      )}
    </>
  );
}

function AiMessage({
  message,
  playingId,
  audioElapsed,
  audioDuration,
  onToggleAudio,
  onCopy,
  onRegenerate,
  onFeedback,
  onMore,
  onViewPortfolio,
  onDownloadResume,
  onContact,
}) {
  const isPlaying = playingId === message.id;

  return (
    <div className="msg-row msg-ai">
      <div className="msg-avatar ai-msg-avatar">
        <img src="/assets/avatar.jpg" alt="" />
      </div>

      <div className="ai-body">
        <div className="ai-name">Hridoy AI</div>

        <div className="ai-bubble">
          {message.widget === "portfolio" && (
            <PortfolioWidget text={message.text} onViewPortfolio={onViewPortfolio} />
          )}
          {message.widget === "skills" && <SkillsWidget text={message.text} />}
          {message.widget === "resume" && (
            <ResumeWidget text={message.text} onDownloadResume={onDownloadResume} />
          )}
          {message.widget === "contact" && (
            <ContactWidget text={message.text} onContact={onContact} />
          )}
          {message.widget === "topic" && <TopicWidget text={message.text} topic={message.topic} />}
          {!message.widget && <p className="ai-text only-text">{message.text}</p>}
        </div>

        {message.audio && (
          <AudioPlayer
            messageId={message.id}
            playing={isPlaying}
            elapsed={audioElapsed}
            duration={audioDuration}
            onToggle={onToggleAudio}
          />
        )}

        <div className="msg-toolbar">
          <button
            type="button"
            className={`tool-btn icon-only ${message.feedback === "up" ? "selected" : ""}`}
            aria-label="Helpful response"
            title="Helpful"
            onClick={() => onFeedback(message.id, "up")}
          >
            <ThumbsUp size={16} strokeWidth={2} />
          </button>
          <button
            type="button"
            className={`tool-btn icon-only ${message.feedback === "down" ? "selected" : ""}`}
            aria-label="Not helpful"
            title="Not helpful"
            onClick={() => onFeedback(message.id, "down")}
          >
            <ThumbsDown size={16} strokeWidth={2} />
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={() => onCopy(message)}
            title="Copy response"
          >
            <Copy size={15} strokeWidth={2} />
            <span>Copy</span>
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={() => onRegenerate(message.id)}
            title="Regenerate response"
          >
            <RefreshCw size={15} strokeWidth={2.1} />
            <span>Regenerate</span>
          </button>
          <button
            type="button"
            className="tool-btn icon-only"
            aria-label="More options"
            onClick={() => onMore(message.id)}
          >
            <MoreHorizontal size={18} strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </div>
  );
}

function UserMessage({ message }) {
  return (
    <div className="msg-row msg-user">
      <div className="user-bubble">
        <p>{message.text}</p>
        <div className="user-meta">
          <span>{message.time}</span>
          <CheckCheck size={14} strokeWidth={2.4} />
        </div>
      </div>
      <div className="msg-avatar user-msg-avatar">
        <img src="/assets/avatar.jpg" alt="" />
      </div>
    </div>
  );
}

export default function ChatPanel({
  messages,
  typing,
  playingId,
  audioElapsed,
  audioDuration,
  onToggleAudio,
  onCopy,
  onRegenerate,
  onFeedback,
  onMore,
  onViewPortfolio,
  onDownloadResume,
  onContact,
  onSuggestion,
}) {
  const scrollRef = useRef(null);
  const mountedRef = useRef(false);
  const messageCount = messages.length;

  useEffect(() => {
    // Keep the initial overview pinned to the top; only follow the conversation
    // once the user starts interacting.
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: messageCount > 2 ? "smooth" : "auto" });
  }, [messageCount, typing]);

  const lastMessage = useMemo(() => messages[messages.length - 1], [messages]);

  return (
    <section className="chat-panel" aria-label="Chat with Hridoy AI">
      <div className="chat-scroll" ref={scrollRef}>
        {messages.length === 0 && !typing && (
          <div className="chat-empty">
            <span className="chat-empty-icon">
              <Sparkles size={24} />
            </span>
            <strong>Start a new conversation</strong>
            <p>Ask me about Hridoy&apos;s portfolio, projects, skills, resume or tech stack.</p>
            <div className="chat-empty-prompts">
              {["Show me my portfolio", "Show me my skills", "How can I contact Hridoy?"].map((prompt) => (
                <button key={prompt} type="button" onClick={() => onSuggestion(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((message) =>
          message.role === "user" ? (
            <UserMessage key={message.id} message={message} />
          ) : (
            <AiMessage
              key={message.id}
              message={message}
              playingId={playingId}
              audioElapsed={audioElapsed}
              audioDuration={audioDuration}
              onToggleAudio={onToggleAudio}
              onCopy={onCopy}
              onRegenerate={onRegenerate}
              onFeedback={onFeedback}
              onMore={onMore}
              onViewPortfolio={onViewPortfolio}
              onDownloadResume={onDownloadResume}
              onContact={onContact}
            />
          )
        )}

        {typing && (
          <div className="msg-row msg-ai typing-row">
            <div className="msg-avatar ai-msg-avatar">
              <img src="/assets/avatar.jpg" alt="" />
            </div>
            <div className="ai-body">
              <div className="ai-name">Hridoy AI</div>
              <div className="ai-bubble typing-bubble">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-text">Thinking</span>
              </div>
            </div>
          </div>
        )}

        {!typing && lastMessage?.suggestions?.length > 0 && (
          <div className="chat-suggestions">
            {lastMessage.suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="chat-suggestion"
                onClick={() => onSuggestion(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
