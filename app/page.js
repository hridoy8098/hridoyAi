import Dashboard from "@/components/Dashboard";
import { ContentProvider } from "@/components/ContentContext";
import { getPublicContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Page() {
  const content = await getPublicContent();

  return (
    <ContentProvider content={content}>
      <Dashboard />
    </ContentProvider>
  );
}
