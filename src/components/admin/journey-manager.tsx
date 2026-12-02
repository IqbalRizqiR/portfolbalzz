"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Save, Plus, Trash2, Loader2 } from "lucide-react";
import type {
  AboutStat,
  JourneyMilestoneDTO,
  SiteSettingsDTO,
} from "@/lib/default-data";
import type { Tone } from "@/components/ui/accent-pill";
import { AccentPill } from "@/components/ui/accent-pill";
import { Button } from "@/components/ui/button";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import {
  deleteJourneyMilestoneAction,
  saveAboutContentAction,
  saveJourneyMilestoneAction,
} from "@/actions/portfolio";
import { useToast } from "@/components/ui/toast";

export function JourneyManager({
  settings,
  initialMilestones,
}: {
  settings: SiteSettingsDTO;
  initialMilestones: JourneyMilestoneDTO[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [aboutTitle, setAboutTitle] = React.useState(settings.aboutSectionTitle);
  const [aboutSubtitle, setAboutSubtitle] = React.useState(
    settings.aboutSectionSubtitle
  );
  const [aboutHeading, setAboutHeading] = React.useState(settings.aboutHeading);
  const [bios, setBios] = React.useState<string[]>(settings.aboutBioParagraphs);
  const [stats, setStats] = React.useState<AboutStat[]>(settings.aboutStats);
  const [savingAbout, setSavingAbout] = React.useState(false);
  const [polishing, setPolishing] = React.useState(false);

  const [milestones, setMilestones] =
    React.useState<JourneyMilestoneDTO[]>(initialMilestones);
  const [editing, setEditing] = React.useState<JourneyMilestoneDTO>({
    id: "",
    yearLabel: "2026",
    title: "",
    description: "",
    accentTone: "SKY",
    isHighlighted: false,
    sortOrder: initialMilestones.length + 1,
    isPublished: true,
  });
  const [savingMs, setSavingMs] = React.useState(false);

  async function polishWithGemini() {
    setPolishing(true);
    try {
      const res = await fetch("/api/admin/ai/bio-polish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline: aboutHeading,
          paragraphs: bios,
          tone: "technical",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gemini polish failed.");
      setAboutHeading(data.headline);
      setBios(data.paragraphs);
      toast.push("success", "Gemini refined your About heading and bio.");
    } catch (err) {
      toast.push("error", err instanceof Error ? err.message : "AI error.");
    } finally {
      setPolishing(false);
    }
  }

  async function saveAbout(e: React.FormEvent) {
    e.preventDefault();
    setSavingAbout(true);
    try {
      await saveAboutContentAction({
        aboutSectionTitle: aboutTitle,
        aboutSectionSubtitle: aboutSubtitle,
        aboutHeading,
        aboutBioParagraphs: bios.filter((b) => b.trim().length > 0),
        aboutStats: stats,
      });
      toast.push("success", "About copy & stats published + cache cleared.");
      router.refresh();
    } catch (err) {
      toast.push(
        "error",
        err instanceof Error ? err.message : "Failed to save About copy."
      );
    } finally {
      setSavingAbout(false);
    }
  }

  async function saveMilestone(e: React.FormEvent) {
    e.preventDefault();
    setSavingMs(true);
    try {
      const isExisting = Boolean(editing.id && !editing.id.startsWith("ms-"));
      await saveJourneyMilestoneAction({
        ...editing,
        id: isExisting ? editing.id : undefined,
      });
      toast.push("success", "Milestone saved & live timeline updated.");
      setEditing({
        id: "",
        yearLabel: "2026",
        title: "",
        description: "",
        accentTone: "SKY",
        isHighlighted: false,
        sortOrder: milestones.length + 1,
        isPublished: true,
      });
      router.refresh();
    } catch (err) {
      toast.push(
        "error",
        err instanceof Error ? err.message : "Failed to save milestone."
      );
    } finally {
      setSavingMs(false);
    }
  }

  async function removeMilestone(id: string) {
    if (id.startsWith("ms-")) return;
    await deleteJourneyMilestoneAction(id);
    setMilestones((prev) => prev.filter((m) => m.id !== id));
    toast.push("success", "Milestone removed.");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#F8FAFC]">About &amp; Journey</h1>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Customize your About section copy, Quick Stats, and vertical Journey
          timeline milestones.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: About Section Editor */}
        <form
          onSubmit={saveAbout}
          className="xl:col-span-6 rounded-[16px] border border-white/[0.08] bg-[#131722] p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <h2 className="text-base font-bold text-[#F8FAFC]">
              About Story &amp; Stats
            </h2>
            <Button
              variant="glass"
              size="sm"
              disabled={polishing}
              onClick={polishWithGemini}
            >
              {polishing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
              )}
              Polish with Gemini
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                SECTION TITLE
              </label>
              <input
                value={aboutTitle}
                onChange={(e) => setAboutTitle(e.target.value)}
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                SECTION SUBTITLE
              </label>
              <input
                value={aboutSubtitle}
                onChange={(e) => setAboutSubtitle(e.target.value)}
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
              STORY HEADING
            </label>
            <input
              value={aboutHeading}
              onChange={(e) => setAboutHeading(e.target.value)}
              className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-sm text-[#F8FAFC]"
            />
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
              BIO PARAGRAPHS (BLANK LINE SEPARATES PARAGRAPHS)
            </label>
            <textarea
              rows={6}
              value={bios.join("\n\n")}
              onChange={(e) =>
                setBios(
                  e.target.value
                    .split(/\n\s*\n/)
                    .map((p) => p.trim())
                    .filter(Boolean)
                )
              }
              className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] p-3 text-xs leading-relaxed text-[#F8FAFC]"
            />
          </div>

          <div className="space-y-2">
            <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
              QUICK STATS (3 TILES)
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {stats.map((st, idx) => (
                <div
                  key={idx}
                  className="rounded-[10px] border border-white/[0.08] bg-[#0B0E14] p-2.5 space-y-1.5"
                >
                  <input
                    value={st.value}
                    onChange={(e) => {
                      const next = [...stats];
                      next[idx] = { ...st, value: e.target.value };
                      setStats(next);
                    }}
                    className="w-full rounded border border-white/[0.08] bg-[#131722] px-2 py-1 text-xs font-bold text-[#38BDF8]"
                  />
                  <input
                    value={st.label}
                    onChange={(e) => {
                      const next = [...stats];
                      next[idx] = { ...st, label: e.target.value };
                      setStats(next);
                    }}
                    className="w-full rounded border border-white/[0.08] bg-[#131722] px-2 py-1 text-[11px] text-[#94A3B8]"
                  />
                </div>
              ))}
            </div>
          </div>

          <Button type="submit" variant="primary" disabled={savingAbout}>
            {savingAbout ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save About Copy
          </Button>
        </form>

        {/* Right: Milestones CRUD */}
        <div className="xl:col-span-6 space-y-5">
          <form
            onSubmit={saveMilestone}
            className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-6 space-y-3.5"
          >
            <h2 className="text-base font-bold text-[#F8FAFC]">
              {editing.id ? "Edit Milestone" : "Add Journey Milestone"}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                required
                placeholder="2026"
                value={editing.yearLabel}
                onChange={(e) =>
                  setEditing({ ...editing, yearLabel: e.target.value })
                }
                className="rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
              />
              <select
                value={editing.accentTone}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    accentTone: e.target.value as Tone,
                  })
                }
                className="rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
              >
                <option value="SKY">Sky</option>
                <option value="MINT">Mint</option>
                <option value="CORAL">Coral</option>
              </select>
              <input
                type="number"
                value={editing.sortOrder}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    sortOrder: Number(e.target.value) || 0,
                  })
                }
                placeholder="Order"
                className="rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
              />
            </div>

            <input
              required
              placeholder="Milestone title"
              value={editing.title}
              onChange={(e) =>
                setEditing({ ...editing, title: e.target.value })
              }
              className="w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-sm text-[#F8FAFC]"
            />

            <textarea
              required
              rows={2}
              placeholder="Milestone description..."
              value={editing.description}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              className="w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] p-3 text-xs text-[#F8FAFC]"
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="w-48">
                <ToggleSwitch
                  label="Coral Highlight Card"
                  checked={editing.isHighlighted}
                  onChange={(val) =>
                    setEditing({ ...editing, isHighlighted: val })
                  }
                />
              </div>
              <Button type="submit" variant="primary" size="sm" disabled={savingMs}>
                <Plus className="h-3.5 w-3.5" />
                {editing.id ? "Update Milestone" : "Add Milestone"}
              </Button>
            </div>
          </form>

          <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] divide-y divide-white/[0.06]">
            {milestones.map((m) => (
              <div key={m.id} className="flex items-start justify-between gap-4 p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <AccentPill tone={m.accentTone}>{m.yearLabel}</AccentPill>
                    {m.isHighlighted && (
                      <span className="font-mono text-[10px] text-[#FB7185]">
                        HIGHLIGHTED
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-[#F8FAFC]">
                    {m.title}
                  </div>
                  <p className="text-xs text-[#94A3B8]">{m.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditing(m)}
                    className="font-mono text-xs text-[#38BDF8] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                  {!m.id.startsWith("ms-") && (
                    <button
                      type="button"
                      onClick={() => removeMilestone(m.id)}
                      className="p-1 text-[#64748B] hover:text-[#FB7185] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
