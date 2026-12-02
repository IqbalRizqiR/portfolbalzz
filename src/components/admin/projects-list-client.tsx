"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Share2 } from "lucide-react";
import type { ProjectDTO } from "@/lib/default-data";
import { AccentPill } from "@/components/ui/accent-pill";
import { Button } from "@/components/ui/button";
import { LinkedInShortcutDrawer } from "./linkedin-shortcut-drawer";

export function ProjectsListClient({
  projects,
  canonicalBaseUrl,
}: {
  projects: ProjectDTO[];
  canonicalBaseUrl: string;
}) {
  const [linkedInProject, setLinkedInProject] =
    React.useState<ProjectDTO | null>(null);

  return (
    <>
      <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] divide-y divide-white/[0.06]">
        {projects.map((project) => (
          <div
            key={project.id}
            className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-[#F8FAFC]">
                  {project.title}
                </span>
                <AccentPill tone={project.statusTone}>
                  {project.statusBadge}
                </AccentPill>
                {project.status !== "PUBLISHED" && (
                  <span className="rounded bg-white/[0.08] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8]">
                    {project.status}
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-[#94A3B8]">
                {project.shortSummary}
              </p>
              <div className="font-mono text-[11px] text-[#64748B]">
                /{project.slug} · {project.techStack.join(" · ")}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {project.hasCaseStudy && (
                <Link
                  href={`/projects/${project.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 font-mono text-xs text-[#94A3B8] hover:text-[#F8FAFC]"
                >
                  View <ExternalLink className="h-3 w-3" />
                </Link>
              )}
              <Button
                variant="glass"
                size="sm"
                onClick={() => setLinkedInProject(project)}
              >
                <Share2 className="h-3.5 w-3.5 text-[#38BDF8]" />
                LinkedIn
              </Button>
              <Link href={`/admin/projects/${project.id}`}>
                <Button variant="glass" size="sm">
                  Edit <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        ))}
      </div>

      {linkedInProject && (
        <LinkedInShortcutDrawer
          open={Boolean(linkedInProject)}
          onClose={() => setLinkedInProject(null)}
          project={linkedInProject}
          canonicalBaseUrl={canonicalBaseUrl}
        />
      )}
    </>
  );
}
