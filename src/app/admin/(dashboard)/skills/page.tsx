import { getAdminDashboardData } from "@/lib/admin-data";
import { SkillsManager } from "@/components/admin/skills-manager";

export default async function AdminSkillsPage() {
  const data = await getAdminDashboardData();
  return <SkillsManager initialCategories={data.skillCategories} />;
}
