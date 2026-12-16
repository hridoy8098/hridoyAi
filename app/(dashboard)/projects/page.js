"use client";

import { useDashboard } from "@/components/DashboardContext";
import ProjectsPage from "@/components/pages/ProjectsPage";

export default function ProjectsPageWrapper() {
  const { onAskAI, onNavigateSection } = useDashboard();

  return <ProjectsPage onAskAI={onAskAI} onNavigateSection={onNavigateSection} />;
}