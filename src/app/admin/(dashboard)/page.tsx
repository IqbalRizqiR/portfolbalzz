import { getAdminDashboardData } from "@/lib/admin-data";
import { OverviewClient } from "@/components/admin/overview-client";

export default async function AdminOverviewPage() {
  const data = await getAdminDashboardData();
  return <OverviewClient data={data} />;
}
