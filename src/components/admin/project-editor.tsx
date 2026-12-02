"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Sparkles,
  Share2,
  Save,
  Rocket,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { ArchitectureNode, ProjectDTO } from "@/lib/default-data";
import type { Tone } from "@/components/ui/accent-pill";
import { Button } from "@/components/ui/button";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { ProjectCard } from "@/components/public/project-card";
import { R2Uploader } from "./r2-uploader";
import { LinkedInShortcutDrawer } from "./linkedin-shortcut-drawer";
import { deleteProjectAction, saveProjectAction } from "@/actions/portfolio";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/components/ui/cn";

const EMPTY_PROJECT: ProjectDTO = {
  id: "",
  slug: "new-project",
  title: "Untitled Portfolio Project",
  statusBadge: "Production",
  statusTone: "SKY",
  category: "PRODUCTION",
  shortSummary:
    "Fullstack system built for high-reliability production workloads.",
  techStack: ["Next.js", "Prisma", "PostgreSQL"],
  telemetryTag: "service.prod · runtime",
  telemetrySnippet: "[api] p95 18ms · healthy\n[cache] upstash hit rate 98%",
  coverImageUrl: null,
  coverImageKey: null,
  liveUrl: null,
  repoUrl: null,
  status: "DRAFT",
  isFeaturedOnHome: true,
  hasCaseStudy: false,
  sortOrder: 10,
  caseStudyEyebrow: "CASE STUDY",
  caseStudyTitle: "",
  caseStudySubtitle: "",
  clientName: "",
  role: "Fullstack Engineer",
  timeline: "2026",
  architectureNodes: [],
  devopsLayerStack: "Docker · Nginx · AWS · Terraform",
  appDecisions: [],
  infraDecisions: [],
  metaTitle: "",
  metaDescription: "",
  linkedinPostDraft: null,
  lastSharedToLinkedinAt: null,
};

export function ProjectEditor({
  initialProject,
  brandName,
  canonicalBaseUrl,
}: {
  initialProject?: ProjectDTO;
  brandName: string;
  canonicalBaseUrl: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = React.useState<ProjectDTO>(
    initialProject ?? EMPTY_PROJECT
  );
  const [activeTab, setActiveTab] = React.useState<"core" | "case" | "seo">(
    "core"
  );
  const [newTag, setNewTag] = React.useState("");
  const [aiNotes, setAiNotes] = React.useState("");
  const [aiLoading, setAiLoading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [linkedInOpen, setLinkedInOpen] = React.useState(false);

  const isExisting = Boolean(form.id && !form.id.startsWith("proj-"));

  function addStackChip(raw: string) {
    const clean = raw.trim();
    if (!clean || form.techStack.includes(clean)) return;
    setForm((prev) => ({ ...prev, techStack: [...prev.techStack, clean] }));
    setNewTag("");
  }

  function removeStackChip(tag: string) {
    setForm((prev) => ({
      ...prev,
      techStack: prev.techStack.filter((t) => t !== tag),
    }));
  }

  async function runGeminiCopilot() {
    if (!aiNotes.trim()) {
      toast.push("info", "Paste rough project notes first for Gemini Copilot.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/admin/ai/project-copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          notes: aiNotes,
          entityId: form.id || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gemini failed.");

      setForm((prev) => ({
        ...prev,
        shortSummary: data.shortSummary || prev.shortSummary,
        techStack:
          Array.isArray(data.techStack) && data.techStack.length > 0
            ? data.techStack
            : prev.techStack,
        telemetryTag: data.telemetryTag || prev.telemetryTag,
        telemetrySnippet: data.telemetrySnippet || prev.telemetrySnippet,
        statusBadge: data.statusBadge || prev.statusBadge,
      }));
      toast.push("success", "Gemini Copilot populated card fields — review & save.");
    } catch (err) {
      toast.push("error", err instanceof Error ? err.message : "AI request failed.");
    } finally {
      setAiLoading(false);
    }
  }

  async function runGeminiArchitect() {
    setAiLoading(true);
    try {
      const res = await fetch("/api/admin/ai/case-study-architect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          summary: form.shortSummary,
          techStack: form.techStack,
          entityId: form.id || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gemini failed.");

      setForm((prev) => ({
        ...prev,
        hasCaseStudy: true,
        caseStudyTitle: prev.caseStudyTitle || prev.title,
        caseStudySubtitle: data.caseStudySubtitle || prev.caseStudySubtitle,
        architectureNodes: data.architectureNodes ?? prev.architectureNodes,
        devopsLayerStack: data.devopsLayerStack ?? prev.devopsLayerStack,
        appDecisions: data.appDecisions ?? prev.appDecisions,
        infraDecisions: data.infraDecisions ?? prev.infraDecisions,
      }));
      toast.push("success", "Gemini synthesized architecture pipeline & highlights.");
    } catch (err) {
      toast.push("error", err instanceof Error ? err.message : "AI request failed.");
    } finally {
      setAiLoading(false);
    }
  }

  async function runGeminiSeo() {
    setAiLoading(true);
    try {
      const res = await fetch("/api/admin/ai/seo-meta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          context: `${form.shortSummary}\nStack: ${form.techStack.join(", ")}`,
          entityType: "Project",
          entityId: form.id || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gemini failed.");

      setForm((prev) => ({
        ...prev,
        metaTitle: data.metaTitle || prev.metaTitle,
        metaDescription: data.metaDescription || prev.metaDescription,
      }));
      toast.push("success", "Gemini generated SEO title & description.");
    } catch (err) {
      toast.push("error", err instanceof Error ? err.message : "AI request failed.");
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSave(publishStatus: "DRAFT" | "PUBLISHED") {
    setSaving(true);
    try {
      const result = await saveProjectAction({
        ...form,
        id: isExisting ? form.id : undefined,
        status: publishStatus,
      });
      toast.push(
        "success",
        publishStatus === "PUBLISHED"
          ? `Published to ${brandName} & cache invalidated!`
          : "Saved project as draft."
      );
      if (!isExisting && result.id) {
        router.push(`/admin/projects/${result.id}`);
      } else {
        router.refresh();
      }
    } catch (err) {
      toast.push(
        "error",
        err instanceof Error ? err.message : "Could not save project."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!isExisting) return;
    if (!window.confirm(`Delete "${form.title}" permanently?`)) return;
    await deleteProjectAction(form.id);
    toast.push("success", "Project deleted.");
    router.push("/admin/projects");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#38BDF8] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            PROJECTS / {isExisting ? `EDITING ${form.slug.toUpperCase()}` : "NEW PROJECT"}
          </Link>
          <h1 className="mt-1.5 text-2xl font-bold text-[#F8FAFC]">
            {isExisting ? `Edit Project — ${form.title}` : "New Portfolio Project"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="glass"
            size="sm"
            onClick={() => setLinkedInOpen(true)}
          >
            <Share2 className="h-3.5 w-3.5 text-[#38BDF8]" />
            LinkedIn Shortcut
          </Button>
          <Button
            variant="glass"
            size="md"
            disabled={saving}
            onClick={() => handleSave("DRAFT")}
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </Button>
          <Button
            variant="primary"
            size="md"
            disabled={saving}
            onClick={() => handleSave("PUBLISHED")}
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Rocket className="h-3.5 w-3.5" />
            )}
            Publish to {brandName}
          </Button>
        </div>
      </div>

      {/* 2-Col Split Workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Form Fields Card */}
        <div className="xl:col-span-7 rounded-[16px] border border-white/[0.08] bg-[#131722] p-6 space-y-5">
          {/* Sub-Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-white/[0.08] pb-4">
            {(
              [
                { id: "core", label: "Core & Card" },
                { id: "case", label: "Case Study & Architecture" },
                { id: "seo", label: "SEO & Meta" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                  activeTab === t.id
                    ? "bg-[#38BDF8] text-[#0B0E14] font-semibold"
                    : "bg-[#1B2130] text-[#94A3B8] hover:text-[#F8FAFC]"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === "core" && (
            <div className="space-y-4">
              {/* Inline Gemini Copilot */}
              <div className="rounded-[12px] border border-[#38BDF8]/25 bg-[#38BDF8]/[0.06] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#38BDF8]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Gemini Project Copilot
                  </span>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={aiLoading}
                    onClick={runGeminiCopilot}
                  >
                    {aiLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      "Auto-Fill Card"
                    )}
                  </Button>
                </div>
                <textarea
                  rows={2}
                  value={aiNotes}
                  onChange={(e) => setAiNotes(e.target.value)}
                  placeholder="Paste raw notes or repo README bullets — Gemini will draft summary, stack tags & telemetry lines..."
                  className="w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] p-2.5 text-xs text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                  PROJECT TITLE
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#38BDF8]/60 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                    URL SLUG ({brandName}/projects/...)
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                      })
                    }
                    className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 font-mono text-xs text-[#38BDF8] focus:border-[#38BDF8]/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                    STATUS BADGE
                  </label>
                  <input
                    type="text"
                    value={form.statusBadge}
                    onChange={(e) =>
                      setForm({ ...form, statusBadge: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#38BDF8]/60 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                    ACCENT TONE
                  </label>
                  <select
                    value={form.statusTone}
                    onChange={(e) =>
                      setForm({ ...form, statusTone: e.target.value as Tone })
                    }
                    className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  >
                    <option value="SKY">Electric Sky (#38BDF8)</option>
                    <option value="MINT">Live Mint (#34D399)</option>
                    <option value="CORAL">Playful Coral (#FB7185)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                    CATEGORY
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as ProjectDTO["category"],
                      })
                    }
                    className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  >
                    <option value="PRODUCTION">Production</option>
                    <option value="RD">R&amp;D / Hardware</option>
                    <option value="SAAS">SaaS</option>
                    <option value="OPEN_SOURCE">Open Source</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                  SHORT SUMMARY
                </label>
                <textarea
                  rows={3}
                  value={form.shortSummary}
                  onChange={(e) =>
                    setForm({ ...form, shortSummary: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] p-3.5 text-sm text-[#F8FAFC] focus:border-[#38BDF8]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                  TECH STACK TAGS
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {form.techStack.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/[0.1] bg-[#1B2130] px-3 py-1.5 text-xs text-[#F8FAFC]"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeStackChip(tag)}
                        className="text-[#94A3B8] hover:text-[#FB7185] cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addStackChip(newTag);
                      }
                    }}
                    placeholder="Add stack chip (press Enter)..."
                    className="flex-1 rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
                  />
                  <Button
                    variant="glass"
                    size="sm"
                    onClick={() => addStackChip(newTag)}
                  >
                    Add
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                    TELEMETRY TAG (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    value={form.telemetryTag ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, telemetryTag: e.target.value })
                    }
                    placeholder="viviashop.prod · sync-engine"
                    className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 font-mono text-xs text-[#38BDF8]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                    SORT ORDER
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
                    }
                    className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 font-mono text-xs text-[#F8FAFC]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                  CARD TELEMETRY SNIPPET (OPTIONAL)
                </label>
                <textarea
                  rows={2}
                  value={form.telemetrySnippet ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, telemetrySnippet: e.target.value })
                  }
                  placeholder="[octane] 8 workers · p95 18ms"
                  className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] p-3 font-mono text-xs text-[#38BDF8]"
                />
              </div>

              <R2Uploader
                purpose="PROJECT_COVER"
                label="Cover Image (Optional — Overrides Terminal Banner)"
                accept="image/webp,image/png,image/jpeg,image/avif"
                maxLabel="Max 3 MB · WebP/PNG/JPG"
                currentUrl={form.coverImageUrl}
                onUploaded={({ publicUrl, objectKey }) =>
                  setForm((prev) => ({
                    ...prev,
                    coverImageUrl: publicUrl,
                    coverImageKey: objectKey,
                  }))
                }
                onClear={() =>
                  setForm((prev) => ({
                    ...prev,
                    coverImageUrl: null,
                    coverImageKey: null,
                  }))
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                    LIVE URL
                  </label>
                  <input
                    type="url"
                    value={form.liveUrl ?? ""}
                    onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                    placeholder="https://..."
                    className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-xs text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                    REPO URL
                  </label>
                  <input
                    type="url"
                    value={form.repoUrl ?? ""}
                    onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-xs text-[#F8FAFC]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "case" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-[12px] border border-[#38BDF8]/25 bg-[#38BDF8]/[0.06] p-3.5">
                <span className="text-xs text-[#E2E8F0]">
                  Synthesize 4-step System Architecture Flow & highlights using Gemini
                </span>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={aiLoading}
                  onClick={runGeminiArchitect}
                >
                  {aiLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Synthesize
                    </>
                  )}
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#94A3B8]">
                    CLIENT
                  </label>
                  <input
                    type="text"
                    value={form.clientName ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, clientName: e.target.value })
                    }
                    className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#94A3B8]">
                    ROLE
                  </label>
                  <input
                    type="text"
                    value={form.role ?? ""}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#94A3B8]">
                    TIMELINE
                  </label>
                  <input
                    type="text"
                    value={form.timeline ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, timeline: e.target.value })
                    }
                    className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#94A3B8]">
                  CASE STUDY HEADLINE &amp; SUBTITLE
                </label>
                <input
                  type="text"
                  value={form.caseStudyTitle ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, caseStudyTitle: e.target.value })
                  }
                  placeholder={form.title}
                  className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-sm text-[#F8FAFC]"
                />
                <textarea
                  rows={2}
                  value={form.caseStudySubtitle ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, caseStudySubtitle: e.target.value })
                  }
                  placeholder="Case study overview subtitle..."
                  className="mt-2 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] p-3 text-xs text-[#F8FAFC]"
                />
              </div>

              {/* Architecture Nodes Builder */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase text-[#94A3B8]">
                    ARCHITECTURE PIPELINE NODES
                  </span>
                  <Button
                    variant="glass"
                    size="sm"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        architectureNodes: [
                          ...prev.architectureNodes,
                          {
                            step: `0${prev.architectureNodes.length + 1} · LAYER`,
                            title: "Service Node",
                            subtitle: "Responsibility",
                            tone: "SKY",
                            highlighted: false,
                          },
                        ],
                      }))
                    }
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Node
                  </Button>
                </div>

                {form.architectureNodes.map((node, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-2 rounded-[12px] border border-white/[0.08] bg-[#0B0E14] p-3 sm:grid-cols-12"
                  >
                    <input
                      value={node.step}
                      onChange={(e) => {
                        const next = [...form.architectureNodes];
                        next[idx] = { ...node, step: e.target.value };
                        setForm({ ...form, architectureNodes: next });
                      }}
                      className="sm:col-span-3 rounded border border-white/[0.08] bg-[#131722] px-2 py-1.5 font-mono text-[11px] text-[#38BDF8]"
                    />
                    <input
                      value={node.title}
                      onChange={(e) => {
                        const next = [...form.architectureNodes];
                        next[idx] = { ...node, title: e.target.value };
                        setForm({ ...form, architectureNodes: next });
                      }}
                      className="sm:col-span-4 rounded border border-white/[0.08] bg-[#131722] px-2 py-1.5 text-xs text-[#F8FAFC]"
                    />
                    <input
                      value={node.subtitle}
                      onChange={(e) => {
                        const next = [...form.architectureNodes];
                        next[idx] = { ...node, subtitle: e.target.value };
                        setForm({ ...form, architectureNodes: next });
                      }}
                      className="sm:col-span-3 rounded border border-white/[0.08] bg-[#131722] px-2 py-1.5 text-xs text-[#94A3B8]"
                    />
                    <div className="sm:col-span-2 flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        title="Highlight Node"
                        onClick={() => {
                          const next = form.architectureNodes.map((n, i) => ({
                            ...n,
                            highlighted: i === idx ? !n.highlighted : false,
                          })) as ArchitectureNode[];
                          setForm({ ...form, architectureNodes: next });
                        }}
                        className={cn(
                          "rounded px-2 py-1 font-mono text-[10px] cursor-pointer",
                          node.highlighted
                            ? "bg-[#38BDF8]/20 text-[#38BDF8]"
                            : "bg-[#1B2130] text-[#64748B]"
                        )}
                      >
                        HL
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            architectureNodes: form.architectureNodes.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="p-1 text-[#64748B] hover:text-[#FB7185] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#94A3B8]">
                  DEVOPS &amp; INFRASTRUCTURE LAYER RAIL
                </label>
                <input
                  type="text"
                  value={form.devopsLayerStack ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, devopsLayerStack: e.target.value })
                  }
                  className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 font-mono text-xs text-[#34D399]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#38BDF8]">
                    APPLICATION DECISIONS (1 PER LINE)
                  </label>
                  <textarea
                    rows={4}
                    value={form.appDecisions.join("\n")}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        appDecisions: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] p-2.5 text-xs text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#34D399]">
                    INFRASTRUCTURE DECISIONS (1 PER LINE)
                  </label>
                  <textarea
                    rows={4}
                    value={form.infraDecisions.join("\n")}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        infraDecisions: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] p-2.5 text-xs text-[#F8FAFC]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "seo" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-[12px] border border-[#38BDF8]/25 bg-[#38BDF8]/[0.06] p-3.5">
                <span className="text-xs text-[#E2E8F0]">
                  Optimize meta title (&le;60 chars) &amp; description (&le;155 chars)
                </span>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={aiLoading}
                  onClick={runGeminiSeo}
                >
                  {aiLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Generate SEO
                    </>
                  )}
                </Button>
              </div>

              <div>
                <div className="flex justify-between font-mono text-[11px] text-[#94A3B8]">
                  <span>META TITLE OVERRIDE</span>
                  <span>{(form.metaTitle ?? "").length}/60</span>
                </div>
                <input
                  type="text"
                  value={form.metaTitle ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, metaTitle: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[11px] text-[#94A3B8]">
                  <span>META DESCRIPTION OVERRIDE</span>
                  <span>{(form.metaDescription ?? "").length}/155</span>
                </div>
                <textarea
                  rows={3}
                  value={form.metaDescription ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, metaDescription: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] p-3.5 text-sm text-[#F8FAFC]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Card Preview & Publishing Controls */}
        <div className="xl:col-span-5 space-y-5">
          <div className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#34D399]">
              ● LIVE PREVIEW ON {brandName.toUpperCase()}
            </div>
            <ProjectCard project={form} disableLink />
          </div>

          <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-5 space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
              PUBLISHING CONTROLS
            </div>
            <ToggleSwitch
              label="Featured on Home"
              checked={form.isFeaturedOnHome}
              onChange={(val) => setForm({ ...form, isFeaturedOnHome: val })}
            />
            <ToggleSwitch
              label="Enable Case Study Page"
              checked={form.hasCaseStudy}
              onChange={(val) => setForm({ ...form, hasCaseStudy: val })}
            />
            {isExisting && (
              <div className="pt-3 border-t border-white/[0.08]">
                <Button
                  variant="danger"
                  size="sm"
                  className="w-full"
                  onClick={handleDelete}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Project
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <LinkedInShortcutDrawer
        open={linkedInOpen}
        onClose={() => setLinkedInOpen(false)}
        project={form}
        canonicalBaseUrl={canonicalBaseUrl}
      />
    </div>
  );
}
