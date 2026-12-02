import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { ProjectDTO } from "@/lib/default-data";
import { AccentPill, TONE_STYLES } from "@/components/ui/accent-pill";
import { cn } from "@/components/ui/cn";

export function ProjectCard({
  project,
  disableLink = false,
}: {
  project: ProjectDTO;
  disableLink?: boolean;
}) {
  const tone = TONE_STYLES[project.statusTone] ?? TONE_STYLES.SKY;
  const hasBanner = Boolean(
    project.telemetryTag || project.telemetrySnippet || project.coverImageUrl
  );

  const cardInner = (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[16px] border border-white/[0.08] bg-[#131722] transition-all duration-200",
        !disableLink &&
          project.hasCaseStudy &&
          "hover:border-[#38BDF8]/40 hover:-translate-y-0.5"
      )}
    >
      {/* Visual Telemetry Banner or Cover Image */}
      {hasBanner && (
        <div
          className={cn(
            "relative border-b border-white/[0.06] bg-gradient-to-br p-4",
            tone.banner
          )}
        >
          {project.coverImageUrl ? (
            <div className="relative h-28 w-full overflow-hidden rounded-[10px]">
              <Image
                src={project.coverImageUrl}
                alt={project.title}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          ) : (
            <div className="space-y-1.5 font-mono text-[11px]">
              {project.telemetryTag && (
                <div className={cn("font-medium", tone.text)}>
                  {project.telemetryTag}
                </div>
              )}
              {project.telemetrySnippet && (
                <pre className="whitespace-pre-wrap text-[11px] leading-[1.55] text-[#CBD5E1]">
                  {project.telemetrySnippet}
                </pre>
              )}
            </div>
          )}
        </div>
      )}

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <AccentPill tone={project.statusTone}>{project.statusBadge}</AccentPill>
          {project.hasCaseStudy && !disableLink && (
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#64748B] group-hover:text-[#38BDF8]">
              Case Study
              <ArrowUpRight className="h-3 w-3" />
            </span>
          )}
        </div>

        <h3 className="mt-3.5 text-[17px] font-bold text-[#F8FAFC] group-hover:text-white">
          {project.title}
        </h3>

        <p className="mt-2 flex-1 text-[13px] leading-[1.6] text-[#94A3B8]">
          {project.shortSummary}
        </p>

        <div className="mt-4 pt-3 border-t border-white/[0.06] font-mono text-[11px] text-[#64748B]">
          {project.techStack.join(" · ")}
        </div>
      </div>
    </article>
  );

  if (disableLink || !project.hasCaseStudy) {
    return cardInner;
  }

  return (
    <Link href={`/projects/${project.slug}`} className="block h-full">
      {cardInner}
    </Link>
  );
}
