import { getAdminDashboardData } from "@/lib/admin-data";
import { JourneyManager } from "@/components/admin/journey-manager";

export default async function AdminJourneyPage() {
  const data = await getAdminDashboardData();
  return (
    <JourneyManager
      settings={data.settings}
      initialMilestones={data.milestones}
    />
  );
}
