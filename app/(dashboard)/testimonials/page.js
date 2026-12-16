"use client";

import { useDashboard } from "@/components/DashboardContext";
import TestimonialsPage from "@/components/pages/TestimonialsPage";

export default function TestimonialsPageWrapper() {
  const { onAskAI, onNavigateSection } = useDashboard();

  return <TestimonialsPage onAskAI={onAskAI} onNavigateSection={onNavigateSection} />;
}