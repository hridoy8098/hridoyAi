"use client";

import { useDashboard } from "@/components/DashboardContext";
import PortfolioPage from "@/components/pages/PortfolioPage";

export default function PortfolioPageWrapper() {
  const { onAskAI, onDownloadResume, onNavigateSection } = useDashboard();

  return <PortfolioPage onAskAI={onAskAI} onDownloadResume={onDownloadResume} onNavigateSection={onNavigateSection} />;
}