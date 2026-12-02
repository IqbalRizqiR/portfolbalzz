import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAdminDashboardData } from "@/lib/admin-data";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const data = await getAdminDashboardData();

  const commandItems = [
    ...data.projects.map((p) => ({
      id: `proj-${p.id}`,
      label: p.title,
      hint: "Edit Project",
      href: `/admin/projects/${p.id}`,
    })),
    ...data.certificates.map((c) => ({
      id: `cert-${c.id}`,
      label: c.title,
      hint: "Certificate",
      href: "/admin/certificates",
    })),
  ];

  return (
    <AdminShell
      brandName={data.settings.brandName}
      ownerName={data.settings.ownerName}
      ownerInitials={data.settings.ownerInitials}
      avatarUrl={data.settings.avatarUrl}
      counts={{
        projects: data.counts.projects,
        milestones: data.counts.milestones,
        skills: data.counts.skills,
        certificates: data.counts.certificates,
        unreadInquiries: data.counts.unreadInquiries,
      }}
      commandItems={commandItems}
    >
      {children}
    </AdminShell>
  );
}
