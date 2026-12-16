import DashboardShell from "@/components/DashboardShell";
import { ContentProvider } from "@/components/ContentContext";
import { getPublicContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }) {
  const content = await getPublicContent();

  return (
    <ContentProvider content={content}>
      <DashboardShell activeSection="dashboard">{children}</DashboardShell>
    </ContentProvider>
  );
}