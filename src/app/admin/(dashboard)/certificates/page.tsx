import { getAdminDashboardData } from "@/lib/admin-data";
import { CertificatesManager } from "@/components/admin/certificates-manager";

export default async function AdminCertificatesPage() {
  const data = await getAdminDashboardData();
  return <CertificatesManager initialCertificates={data.certificates} />;
}
