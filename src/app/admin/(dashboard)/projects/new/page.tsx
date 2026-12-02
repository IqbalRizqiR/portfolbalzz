import { getAdminDashboardData } from "@/lib/admin-data";
import { ProjectEditor } from "@/components/admin/project-editor";

export default async function NewProjectPage() {
  const data = await getAdminDashboardData();
  return (
    <ProjectEditor
      brandName={data.settings.brandName}
      canonicalBaseUrl={data.settings.canonicalBaseUrl}
    />
  );
}
