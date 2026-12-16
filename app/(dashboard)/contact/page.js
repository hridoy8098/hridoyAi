"use client";

import { useDashboard } from "@/components/DashboardContext";
import ContactPage from "@/components/pages/ContactPage";

export default function ContactPageWrapper() {
  const { onSentContact } = useDashboard();

  return <ContactPage onSentContact={onSentContact} />;
}