import Link from "next/link";
import { Plus } from "lucide-react";
import { getAdminDashboardData } from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import { ProjectsListClient } from "@/components/admin/projects-list-client";

export default async function AdminProjectsListPage() {
  const data = await getAdminDashboardData();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F8FAFC]">
            Projects &amp; Case Studies
          </h1>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Customize portfolio cards, terminal telemetry snippets, architecture
            flows, and LinkedIn launch posts.
          </p>
        </div>

        <Link href="/admin/projects/new">
          <Button variant="primary" size="md">
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </Link>
      </div>

      <ProjectsListClient
        projects={data.projects}
        canonicalBaseUrl={data.settings.canonicalBaseUrl}
      />
    </div>
  );
}
