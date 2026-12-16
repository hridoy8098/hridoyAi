"use client";

import { useDashboard } from "@/components/DashboardContext";
import ServicesPage from "@/components/pages/ServicesPage";

export default function ServicesPageWrapper() {
  const { onAskAI, onNavigateSection } = useDashboard();

  return <ServicesPage onAskAI={onAskAI} onNavigateSection={onNavigateSection} />;
}