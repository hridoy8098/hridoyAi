"use client";

import { useDashboard } from "@/components/DashboardContext";
import BlogPage from "@/components/pages/BlogPage";

export default function BlogPageWrapper() {
  const { onAskAI, onNavigateSection } = useDashboard();

  return <BlogPage onAskAI={onAskAI} onNavigateSection={onNavigateSection} />;
}