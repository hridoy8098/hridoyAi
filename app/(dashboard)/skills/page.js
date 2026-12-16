"use client";

import { useDashboard } from "@/components/DashboardContext";
import SkillsPage from "@/components/pages/SkillsPage";

export default function SkillsPageWrapper() {
  const { onAskAI, onNavigateSection } = useDashboard();

  return <SkillsPage onAskAI={onAskAI} onNavigateSection={onNavigateSection} />;
}