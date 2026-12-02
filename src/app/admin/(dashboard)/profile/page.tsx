import { getAdminDashboardData } from "@/lib/admin-data";
import { ProfileManager } from "@/components/admin/profile-manager";

export default async function AdminProfilePage() {
  const data = await getAdminDashboardData();
  return <ProfileManager initialSettings={data.settings} />;
}
