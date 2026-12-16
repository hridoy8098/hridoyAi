"use client";

import { useDashboard } from "@/components/DashboardContext";
import DashboardHome from "@/components/pages/DashboardHome";

export default function DashboardPage() {
  const {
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
  } = useDashboard();

  return (
    <DashboardHome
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
  );
}