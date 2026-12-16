"use client";

import { useDashboard } from "@/components/DashboardContext";
import SettingsPage from "@/components/pages/SettingsPage";

export default function SettingsPageWrapper() {
  const { glowOn, onToggleGlow, onResetDashboard } = useDashboard();

  return <SettingsPage glowOn={glowOn} onToggleGlow={onToggleGlow} onResetDashboard={onResetDashboard} />;
}