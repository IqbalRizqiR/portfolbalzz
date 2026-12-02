import { getAdminDashboardData } from "@/lib/admin-data";
import { SettingsManager } from "@/components/admin/settings-manager";

export default async function AdminSettingsPage() {
  const data = await getAdminDashboardData();
  return (
    <SettingsManager
      initialSettings={data.settings}
      cacheHealth={data.cacheHealth}
    />
  );
}
