"use client";

import * as React from "react";
import {
  X,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  Share2,
  Briefcase,
} from "lucide-react";
import type { ProjectDTO } from "@/lib/default-data";
import {
  buildLinkedInAddProjectUrl,
  buildLinkedInFeedPostUrl,
  buildLinkedInOffsiteShareUrl,
} from "@/lib/linkedin";
import { markProjectSharedToLinkedInAction } from "@/actions/portfolio";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/components/ui/cn";

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="rounded-[12px] border border-white/[0.08] bg-[#0B0E14] p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
          {label}
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 font-mono text-[10px] text-[#38BDF8] hover:text-[#7DD3FC] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#34D399]" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy
            </>
          )}
        </button>
      </div>
      <p className="mt-1.5 whitespace-pre-wrap text-xs text-[#E2E8F0]">{value}</p>
    </div>
  );
}

export function LinkedInShortcutDrawer({
  open,
  onClose,
  project,
  canonicalBaseUrl,
}: {
  open: boolean;
  onClose: () => void;
  project: ProjectDTO;
  canonicalBaseUrl: string;
}) {
  const toast = useToast();
  const [tab, setTab] = React.useState<"post" | "profile">("post");
  const [tone, setTone] = React.useState<"technical" | "story" | "concise">(
    "technical"
  );
  const [generating, setGenerating] = React.useState(false);

  const canonicalUrl = `${canonicalBaseUrl.replace(/\/+$/, "")}${
    project.hasCaseStudy ? `/projects/${project.slug}` : "/#projects"
  }`;

  const defaultPost = React.useMemo(() => {
    if (project.linkedinPostDraft) return project.linkedinPostDraft;
    return `Shipped ${project.title} (${project.statusBadge}).\n\n${project.shortSummary}\n\nStack: ${project.techStack.join(" · ")}\n\nRead the full breakdown: ${canonicalUrl}\n\n#SoftwareEngineering #Fullstack #DevOps`;
  }, [project, canonicalUrl]);

  const [postText, setPostText] = React.useState(defaultPost);

  React.useEffect(() => {
    setPostText(defaultPost);
  }, [defaultPost]);

  if (!open) return null;

  async function draftWithGemini() {
    setGenerating(true);
    try {
      const res = await fetch("/api/admin/ai/linkedin-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: project.title,
          summary: project.shortSummary,
          techStack: project.techStack,
          canonicalUrl,
          tone,
          entityId: project.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gemini drafting failed.");
      }
      setPostText(data.fullPost);
      toast.push("success", "Gemini drafted a LinkedIn launch post.");
    } catch (err) {
      toast.push(
        "error",
        err instanceof Error ? err.message : "Could not generate post."
      );
    } finally {
      setGenerating(false);
    }
  }

  async function launchPostUrl(url: string) {
    if (project.id && !project.id.startsWith("proj-")) {
      await markProjectSharedToLinkedInAction(project.id, postText).catch(
        () => {}
      );
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const profileDescription = [
    project.shortSummary,
    ...(project.appDecisions.length > 0
      ? ["", "Highlights:", ...project.appDecisions.map((d) => `• ${d}`)]
      : []),
    "",
    `Tech Stack: ${project.techStack.join(", ")}`,
  ].join("\n");

  const charCount = postText.length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#06080C]/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-xl flex-col border-l border-white/[0.1] bg-[#131722] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#38BDF8]">
              URL-BASED LINKEDIN SHORTCUTS · ZERO OAUTH
            </div>
            <h3 className="mt-1 text-base font-bold text-[#F8FAFC]">
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#F8FAFC] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-white/[0.08] px-6 py-3">
          <button
            type="button"
            onClick={() => setTab("post")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer",
              tab === "post"
                ? "bg-[#38BDF8] text-[#0B0E14] font-semibold"
                : "bg-[#1B2130] text-[#94A3B8] hover:text-[#F8FAFC]"
            )}
          >
            <Share2 className="h-3.5 w-3.5" />
            Share Post to Feed
          </button>
          <button
            type="button"
            onClick={() => setTab("profile")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer",
              tab === "profile"
                ? "bg-[#38BDF8] text-[#0B0E14] font-semibold"
                : "bg-[#1B2130] text-[#94A3B8] hover:text-[#F8FAFC]"
            )}
          >
            <Briefcase className="h-3.5 w-3.5" />
            Add Project to Profile
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {tab === "post" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[#38BDF8]/25 bg-[#38BDF8]/[0.06] p-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#38BDF8]" />
                  <select
                    value={tone}
                    onChange={(e) =>
                      setTone(e.target.value as "technical" | "story" | "concise")
                    }
                    className="rounded-lg border border-white/[0.1] bg-[#0B0E14] px-2.5 py-1 text-xs text-[#F8FAFC]"
                  >
                    <option value="technical">Technical Deep Dive</option>
                    <option value="story">Builder Story</option>
                    <option value="concise">Short & Punchy</option>
                  </select>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={generating}
                  onClick={draftWithGemini}
                >
                  {generating ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Drafting...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Draft with Gemini
                    </>
                  )}
                </Button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                    POST COMPOSER PAYLOAD
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[11px]",
                      charCount > 3000 ? "text-[#FB7185]" : "text-[#64748B]"
                    )}
                  >
                    {charCount} / 3,000 chars
                  </span>
                </div>
                <textarea
                  rows={10}
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  className="w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] p-3.5 text-xs leading-relaxed text-[#F8FAFC] focus:border-[#38BDF8]/60 focus:outline-none"
                />
                <p className="mt-1.5 font-mono text-[10px] text-[#64748B]">
                  First ~210 characters appear above LinkedIn&apos;s &quot;see more&quot; fold.
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={() => launchPostUrl(buildLinkedInFeedPostUrl(postText))}
                >
                  Open LinkedIn Post Composer (Pre-filled)
                  <ExternalLink className="h-4 w-4" />
                </Button>
                <Button
                  variant="glass"
                  size="md"
                  className="w-full"
                  onClick={() =>
                    launchPostUrl(buildLinkedInOffsiteShareUrl(canonicalUrl))
                  }
                >
                  Share Clean OG Card Only ({canonicalUrl})
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-[12px] border border-white/[0.08] bg-[#0B0E14] p-3.5 text-xs leading-relaxed text-[#94A3B8]">
                LinkedIn&apos;s public API and URL scheme restrict third-party
                writes to the profile{" "}
                <strong className="text-[#F8FAFC]">Projects</strong> section
                (unlike Certifications). This link opens{" "}
                <code className="text-[#38BDF8]">/in/me/edit/forms/project/new/</code>{" "}
                on your signed-in profile — copy the prepared fields &amp; media
                below in one click:
              </div>

              {project.coverImageUrl && (
                <div className="rounded-[12px] border border-[#38BDF8]/25 bg-[#0B0E14] p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#38BDF8]">
                      PROJECT COVER MEDIA (FOR LINKEDIN &quot;ADD MEDIA&quot;)
                    </span>
                    <a
                      href={project.coverImageUrl}
                      target="_blank"
                      rel="noreferrer"
                      download
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-[#34D399] hover:underline"
                    >
                      Open / Download
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.coverImageUrl}
                    alt={project.title}
                    className="h-28 w-full rounded-[8px] border border-white/[0.08] object-cover"
                  />
                  <CopyRow
                    label="Cover Image URL"
                    value={project.coverImageUrl}
                  />
                </div>
              )}

              <div className="space-y-3">
                <CopyRow label="Project Name" value={project.title} />
                <CopyRow
                  label="Timeline"
                  value={project.timeline || "Production"}
                />
                <CopyRow label="Description" value={profileDescription} />
                <CopyRow label="Case Study / Media URL" value={canonicalUrl} />
                <CopyRow
                  label="Skills"
                  value={project.techStack.join(", ")}
                />
              </div>

              <a
                href={buildLinkedInAddProjectUrl()}
                target="_blank"
                rel="noreferrer"
                className="block pt-2"
              >
                <Button variant="primary" size="lg" className="w-full">
                  Open LinkedIn Add Project Form
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
