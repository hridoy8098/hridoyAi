"use client";

import { useDashboard } from "@/components/DashboardContext";
import ResumePage from "@/components/pages/ResumePage";

export default function ResumePageWrapper() {
  const { onDownloadResume, onNavigateSection } = useDashboard();

  return <ResumePage onDownloadResume={onDownloadResume} onNavigateSection={onNavigateSection} />;
}