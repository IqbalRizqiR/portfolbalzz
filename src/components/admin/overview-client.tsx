"use client";

import * as React from "react";
import Link from "next/link";
import { Share2, RefreshCw, Plus, ArrowRight } from "lucide-react";
import type { AdminDashboardData } from "@/lib/admin-data";
import type { ProjectDTO } from "@/lib/default-data";
import { AccentPill } from "@/components/ui/accent-pill";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { LinkedInShortcutDrawer } from "./linkedin-shortcut-drawer";
import { cn } from "@/components/ui/cn";

export function OverviewClient({ data }: { data: AdminDashboardData }) {
  const toast = useToast();
  const [filter, setFilter] = React.useState<"ALL" | "PRODUCTION" | "RD">("ALL");
  const [purging, setPurging] = React.useState(false);
  const [linkedInProject, setLinkedInProject] =
    React.useState<ProjectDTO | null>(null);

  const filteredProjects = React.useMemo(() => {
    if (filter === "ALL") return data.projects;
    return data.projects.filter((p) => p.category === filter);
  }, [filter, data.projects]);

  async function handleRebuildAndPurge() {
    setPurging(true);
    try {
      const res = await fetch("/api/admin/cache/purge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ triggerWebhook: true }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Purge failed.");
      toast.push(
        "success",
        json.webhookTriggered
          ? "Redis cache purged & production rebuild webhook triggered."
          : "Upstash Redis cache & Next.js routes revalidated."
      );
    } catch (err) {
      toast.push(
        "error",
        err instanceof Error ? err.message : "Could not purge cache."
      );
    } finally {
      setPurging(false);
    }
  }

  const totalHits = data.cacheHealth.hits + data.cacheHealth.misses;
  const hitRate =
    totalHits > 0
      ? Math.round((data.cacheHealth.hits / totalHits) * 100)
      : 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold text-[#F8FAFC]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Manage {data.settings.brandName} projects, journey milestones, skills,
            and site status.
          </p>
        </div>

        <Link href="/admin/projects/new" className="md:hidden">
          <Button variant="primary" size="md" className="w-full">
            <Plus className="h-4 w-4" />
            New Portfolio Project
          </Button>
        </Link>
      </div>

      {/* Config Warning Banner when env not connected */}
      {!data.dbConfigured && (
        <div className="rounded-[14px] border border-[#38BDF8]/30 bg-[#38BDF8]/[0.08] px-4 py-3 text-xs text-[#E2E8F0]">
          Previewing with FigCraft seed data. Add <code className="text-[#38BDF8]">DATABASE_URL</code>,{" "}
          <code className="text-[#38BDF8]">DIRECT_URL</code>, and{" "}
          <code className="text-[#38BDF8]">UPSTASH_REDIS_*</code> in{" "}
          <code className="text-[#38BDF8]">.env</code> to persist live edits.
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-5">
          <div className="text-xs text-[#94A3B8]">Published Projects</div>
          <div className="mt-2 text-3xl font-bold text-[#F8FAFC]">
            {String(data.counts.publishedProjects).padStart(2, "0")}
          </div>
          <div className="mt-2 font-mono text-[11px] text-[#38BDF8]">
            {data.counts.flagshipProjects} flagship · {data.counts.projects} total
          </div>
        </div>

        <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-5">
          <div className="text-xs text-[#94A3B8]">Tech Stack Items</div>
          <div className="mt-2 text-3xl font-bold text-[#F8FAFC]">
            {String(data.counts.skills).padStart(2, "0")}
          </div>
          <div className="mt-2 font-mono text-[11px] text-[#34D399]">
            {data.counts.skillCategories} categories synced
          </div>
        </div>

        <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-5">
          <div className="text-xs text-[#94A3B8]">Certificates & Awards</div>
          <div className="mt-2 text-3xl font-bold text-[#F8FAFC]">
            {String(data.counts.certificates).padStart(2, "0")}
          </div>
          <div className="mt-2 font-mono text-[11px] text-[#FB7185] truncate">
            {data.certificates
              .slice(0, 3)
              .map((c) => c.yearLabel)
              .join(" · ") || "Ready"}
          </div>
        </div>

        <div className="rounded-[16px] border border-[#FB7185]/25 bg-[#131722] p-5">
          <div className="text-xs text-[#94A3B8]">Unread Inquiries</div>
          <div className="mt-2 text-3xl font-bold text-[#FB7185]">
            {String(data.counts.unreadInquiries).padStart(2, "0")}
          </div>
          <div className="mt-2 font-mono text-[11px] text-[#64748B]">
            Avg reply &lt; 24h ({data.settings.timezone.split(" ")[0]})
          </div>
        </div>
      </div>

      {/* 2-Column Main Workspace */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Portfolio Projects Table */}
        <div className="xl:col-span-7 rounded-[16px] border border-white/[0.08] bg-[#131722] p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="text-base font-bold text-[#F8FAFC]">
                Portfolio Projects
              </h2>
              <p className="font-mono text-[11px] text-[#64748B]">
                Synced to {data.settings.brandName}/#projects
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: "ALL", label: `All (${data.projects.length})` },
                  { id: "PRODUCTION", label: "Production" },
                  { id: "RD", label: "R&D" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer transition-colors",
                    filter === tab.id
                      ? "bg-[#38BDF8] text-[#0B0E14] font-semibold"
                      : "bg-[#1B2130] text-[#94A3B8] hover:text-[#F8FAFC]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-[#F8FAFC]">
                    {project.title}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[11px] text-[#64748B]">
                    {project.techStack.join(" · ")}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <AccentPill tone={project.statusTone}>
                    {project.statusBadge}
                  </AccentPill>
                  <button
                    type="button"
                    title="Share or Add to LinkedIn"
                    onClick={() => setLinkedInProject(project)}
                    className="rounded-lg border border-white/[0.08] bg-[#1B2130] p-1.5 text-[#94A3B8] hover:border-[#38BDF8]/40 hover:text-[#38BDF8] cursor-pointer"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                  </button>
                  <Link
                    href={`/admin/projects/${project.id}`}
                    className="inline-flex items-center gap-1 font-mono text-xs text-[#94A3B8] hover:text-[#38BDF8]"
                  >
                    Edit <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Utility Column */}
        <div className="xl:col-span-5 space-y-5">
          {/* Recent Inquiries */}
          <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-5">
            <div className="flex items-center justify-between pb-3">
              <h2 className="text-base font-bold text-[#F8FAFC]">
                Recent Inquiries
              </h2>
              <Link
                href="/admin/inquiries"
                className="font-mono text-xs text-[#38BDF8] hover:underline"
              >
                Inbox -&gt;
              </Link>
            </div>

            <div className="space-y-3">
              {data.inquiries.slice(0, 2).map((inq) => (
                <div
                  key={inq.id}
                  className={cn(
                    "rounded-[12px] border p-3.5",
                    inq.status === "UNREAD"
                      ? "border-[#FB7185]/30 bg-[#1B2130]/70"
                      : "border-white/[0.06] bg-[#0B0E14]/60"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#F8FAFC]">
                      {inq.senderName}
                    </span>
                    <span
                      className={cn(
                        "font-mono text-[10px]",
                        inq.status === "UNREAD"
                          ? "text-[#FB7185]"
                          : "text-[#64748B]"
                      )}
                    >
                      {inq.status === "UNREAD" ? "● UNREAD" : inq.status}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[#94A3B8]">
                    {inq.message}
                  </p>
                </div>
              ))}
              {data.inquiries.length === 0 && (
                <p className="text-xs text-[#64748B]">No inquiries yet.</p>
              )}
            </div>
          </div>

          {/* Site & Redis Status Card */}
          <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#F8FAFC]">
                {data.settings.brandName} Status
              </h2>
              <AccentPill tone={data.cacheHealth.connected ? "MINT" : "SKY"} dot>
                {data.cacheHealth.connected
                  ? `REDIS ${data.cacheHealth.latencyMs}ms · ${hitRate}% HIT`
                  : "LIVE READY"}
              </AccentPill>
            </div>

            <div className="mt-4 rounded-[12px] border border-white/[0.06] bg-[#0B0E14]/80 p-3.5 font-mono text-[11px] leading-relaxed text-[#94A3B8]">
              <div>
                <span className="text-[#64748B]">deploy  </span>
                <span className="text-[#F8FAFC]">{data.settings.lastDeploySha}</span>
              </div>
              <div>
                <span className="text-[#64748B]">region  </span>
                <span className="text-[#F8FAFC]">{data.settings.deployRegion}</span>
              </div>
              <div>
                <span className="text-[#64748B]">status  </span>
                <span className="text-[#34D399]">
                  Open to Work: {data.settings.openToWork ? "ENABLED" : "PAUSED"}
                </span>
              </div>
            </div>

            <Button
              variant="glass"
              size="md"
              disabled={purging}
              onClick={handleRebuildAndPurge}
              className="mt-4 w-full"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", purging && "animate-spin")} />
              {purging ? "Purging Cache..." : "Purge Cache & Trigger Rebuild"}
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom Quick Content Modules Row */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#F8FAFC]">
              Journey Milestones
            </h3>
            <Link
              href="/admin/journey"
              className="font-mono text-xs text-[#FB7185] hover:underline"
            >
              + Add Year
            </Link>
          </div>
          <p className="mt-2 truncate font-mono text-xs text-[#94A3B8]">
            {data.milestones
              .map((m) => `${m.yearLabel.split(" ")[0]} ${m.title.split(" ")[0]}`)
              .join(" · ")}
          </p>
        </div>

        <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#F8FAFC]">
              Certificates &amp; Resume PDF
            </h3>
            <Link
              href="/admin/profile"
              className="font-mono text-xs text-[#38BDF8] hover:underline"
            >
              Upload CV -&gt;
            </Link>
          </div>
          <p className="mt-2 truncate font-mono text-xs text-[#94A3B8]">
            Active CV: {data.settings.cvFileName || "Not uploaded"} ·{" "}
            {data.counts.certificates} Verified Awards synced to{" "}
            {data.settings.brandName}
          </p>
        </div>
      </div>

      {linkedInProject && (
        <LinkedInShortcutDrawer
          open={Boolean(linkedInProject)}
          onClose={() => setLinkedInProject(null)}
          project={linkedInProject}
          canonicalBaseUrl={data.settings.canonicalBaseUrl}
        />
      )}
    </div>
  );
}
