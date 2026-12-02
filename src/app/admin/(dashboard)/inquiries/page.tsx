import { getAdminDashboardData } from "@/lib/admin-data";
import { InquiriesManager } from "@/components/admin/inquiries-manager";

export default async function AdminInquiriesPage() {
  const data = await getAdminDashboardData();
  return (
    <InquiriesManager
      initialInquiries={data.inquiries}
      ownerName={data.settings.ownerName}
      openToWork={data.settings.openToWork}
    />
  );
}
