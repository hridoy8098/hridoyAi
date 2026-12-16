"use client";

import HeroCard from "@/components/HeroCard";
import ChatPanel from "@/components/ChatPanel";
import { useContent } from "@/components/ContentContext";
import { INITIAL_MESSAGES } from "@/lib/data";
import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { Sparkles } from "lucide-react";

// Re-export the chat logic hooks from DashboardShell context
// For now, we'll use a simplified version that receives props from parent

export default function DashboardHome({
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
    <div className="dashboard-home">
      {/* Full-body portrait column with speech bubble */}
      <img
        className="hero-photo"
        src="/assets/hero.jpg"
        alt="Hridoy Hussain standing in a black hoodie and white sneakers"
        width="406"
        height="1024"
        draggable="false"
      />

      <HeroCard onTopicClick={onSuggestion} />

      <ChatPanel
        messages={messages}
        typing={typing}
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
        onSuggestion={onSuggestion}
      />
    </div>
  );
}