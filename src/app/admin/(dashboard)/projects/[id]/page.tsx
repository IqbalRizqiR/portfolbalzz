import { notFound } from "next/navigation";
import { getAdminDashboardData } from "@/lib/admin-data";
import { ProjectEditor } from "@/components/admin/project-editor";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getAdminDashboardData();
  const project = data.projects.find((p) => p.id === id);

  if (!project) {
    notFound();
  }

  return (
    <ProjectEditor
      initialProject={project}
      brandName={data.settings.brandName}
      canonicalBaseUrl={data.settings.canonicalBaseUrl}
    />
  );
}
