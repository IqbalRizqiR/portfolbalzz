"use client";

import * as React from "react";
import type { SkillCategoryDTO } from "@/lib/default-data";
import { SectionHeading } from "@/components/ui/section-heading";
import { TONE_STYLES } from "@/components/ui/accent-pill";
import { cn } from "@/components/ui/cn";

export function SkillsSection({
  categories,
}: {
  categories: SkillCategoryDTO[];
}) {
  const [activeSlug, setActiveSlug] = React.useState<string>("all");

  const visibleSkills = React.useMemo(() => {
    if (activeSlug === "all") {
      return categories.flatMap((c) => c.skills);
    }
    return categories.find((c) => c.slug === activeSlug)?.skills ?? [];
  }, [activeSlug, categories]);

  return (
    <section id="skills" className="py-20 sm:py-24">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <SectionHeading
          title="Skills & Tech Stack"
          subtitle="Technologies I use daily across fullstack apps, cloud infra, and realtime IoT."
          tone="MINT"
        />

        {/* Category Filter Tabs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSlug("all")}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-medium transition-all cursor-pointer",
              activeSlug === "all"
                ? "bg-[#38BDF8] text-[#0B0E14] font-semibold"
                : "border border-white/[0.08] bg-[#131722] text-[#94A3B8] hover:text-[#F8FAFC]"
            )}
          >
            All Stack
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveSlug(cat.slug)}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-medium transition-all cursor-pointer",
                activeSlug === cat.slug
                  ? "bg-[#38BDF8] text-[#0B0E14] font-semibold"
                  : "border border-white/[0.08] bg-[#131722] text-[#94A3B8] hover:text-[#F8FAFC]"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Centered Skill Chips */}
        <div className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-3">
          {visibleSkills.map((skill) => {
            const dot =
              TONE_STYLES[skill.accentTone]?.dot ?? TONE_STYLES.SKY.dot;
            return (
              <div
                key={skill.id}
                className="inline-flex items-center gap-2.5 rounded-[10px] border border-white/[0.08] bg-[#1B2130]/90 px-4 py-2.5 text-[13px] font-medium text-[#F8FAFC] transition-colors hover:border-white/[0.18]"
              >
                <span className={cn("h-2 w-2 rounded-full", dot)} />
                <span>{skill.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
