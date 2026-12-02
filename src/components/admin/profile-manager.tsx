"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Save, Sparkles, Loader2 } from "lucide-react";
import type { FloatingChip, SiteSettingsDTO } from "@/lib/default-data";
import { Button } from "@/components/ui/button";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { R2Uploader } from "./r2-uploader";
import { saveProfileSettingsAction } from "@/actions/portfolio";
import { useToast } from "@/components/ui/toast";

export function ProfileManager({
  initialSettings,
}: {
  initialSettings: SiteSettingsDTO;
}) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = React.useState({
    ownerName: initialSettings.ownerName,
    ownerInitials: initialSettings.ownerInitials,
    roleTitle: initialSettings.roleTitle,
    location: initialSettings.location,
    timezone: initialSettings.timezone,
    email: initialSettings.email,
    openToWork: initialSettings.openToWork,
    availabilityLabel: initialSettings.availabilityLabel,
    avatarUrl: initialSettings.avatarUrl,
    avatarKey: initialSettings.avatarKey,
    cvPdfUrl: initialSettings.cvPdfUrl,
    cvPdfKey: initialSettings.cvPdfKey,
    cvFileName: initialSettings.cvFileName,
    heroHeadline: initialSettings.heroHeadline,
    heroDescription: initialSettings.heroDescription,
    heroPrimaryCta: initialSettings.heroPrimaryCta,
    heroSecondaryCta: initialSettings.heroSecondaryCta,
    heroCodeFilename: initialSettings.heroCodeFilename,
    heroCodeSnippet: initialSettings.heroCodeSnippet,
    heroFloatingChips: initialSettings.heroFloatingChips as FloatingChip[],
  });
  const [saving, setSaving] = React.useState(false);
  const [polishing, setPolishing] = React.useState(false);

  async function polishHero() {
    setPolishing(true);
    try {
      const res = await fetch("/api/admin/ai/bio-polish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline: form.heroHeadline,
          paragraphs: [form.heroDescription],
          tone: "recruiter",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gemini failed.");
      setForm((prev) => ({
        ...prev,
        heroHeadline: data.headline,
        heroDescription: data.paragraphs[0] ?? prev.heroDescription,
      }));
      toast.push("success", "Gemini refined your Hero copy.");
    } catch (err) {
      toast.push("error", err instanceof Error ? err.message : "AI failed.");
    } finally {
      setPolishing(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfileSettingsAction(form);
      toast.push("success", "Profile, Hero & CV PDF saved + cache cleared.");
      router.refresh();
    } catch (err) {
      toast.push(
        "error",
        err instanceof Error ? err.message : "Failed to save profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F8FAFC]">
            Profile, Hero &amp; CV PDF
          </h1>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Customize identity, Hero headline, code stage snippet, Avatar, and
            Resume PDF via Cloudflare R2.
          </p>
        </div>

        <Button type="submit" variant="primary" size="md" disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save &amp; Sync Live
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Identity & Hero Copy */}
        <div className="xl:col-span-7 rounded-[16px] border border-white/[0.08] bg-[#131722] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <h2 className="text-base font-bold text-[#F8FAFC]">
              Identity &amp; Hero Copy
            </h2>
            <Button
              variant="glass"
              size="sm"
              disabled={polishing}
              onClick={polishHero}
            >
              {polishing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
              )}
              Polish Hero Copy
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                FULL NAME
              </label>
              <input
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                INITIALS
              </label>
              <input
                value={form.ownerInitials}
                onChange={(e) =>
                  setForm({ ...form, ownerInitials: e.target.value })
                }
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                ROLE TITLE
              </label>
              <input
                value={form.roleTitle}
                onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                LOCATION
              </label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                CONTACT EMAIL
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
              />
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
              HERO H1 HEADLINE
            </label>
            <input
              value={form.heroHeadline}
              onChange={(e) =>
                setForm({ ...form, heroHeadline: e.target.value })
              }
              className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-sm text-[#F8FAFC]"
            />
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
              HERO SHORT DESCRIPTION
            </label>
            <textarea
              rows={3}
              value={form.heroDescription}
              onChange={(e) =>
                setForm({ ...form, heroDescription: e.target.value })
              }
              className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] p-3 text-xs text-[#F8FAFC]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                CODE CARD FILENAME
              </label>
              <input
                value={form.heroCodeFilename}
                onChange={(e) =>
                  setForm({ ...form, heroCodeFilename: e.target.value })
                }
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 font-mono text-xs text-[#38BDF8]"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                AVAILABILITY BADGE
              </label>
              <input
                value={form.availabilityLabel}
                onChange={(e) =>
                  setForm({ ...form, availabilityLabel: e.target.value })
                }
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#34D399]"
              />
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
              HERO CODE CARD SNIPPET
            </label>
            <textarea
              rows={3}
              value={form.heroCodeSnippet}
              onChange={(e) =>
                setForm({ ...form, heroCodeSnippet: e.target.value })
              }
              className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] p-3 font-mono text-xs text-[#38BDF8]"
            />
          </div>

          <ToggleSwitch
            label="Open for Work Indicator Active"
            checked={form.openToWork}
            onChange={(val) => setForm({ ...form, openToWork: val })}
          />
        </div>

        {/* R2 Media Uploads & Floating Chips */}
        <div className="xl:col-span-5 space-y-5">
          <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-6 space-y-5">
            <h2 className="text-base font-bold text-[#F8FAFC]">
              Cloudflare R2 Media Assets
            </h2>

            <R2Uploader
              purpose="AVATAR"
              label="Profile Avatar"
              accept="image/webp,image/png,image/jpeg,image/avif"
              maxLabel="Max 2 MB · WebP/PNG/JPG"
              currentUrl={form.avatarUrl}
              onUploaded={({ publicUrl, objectKey }) =>
                setForm((prev) => ({
                  ...prev,
                  avatarUrl: publicUrl,
                  avatarKey: objectKey,
                }))
              }
              onClear={() =>
                setForm((prev) => ({ ...prev, avatarUrl: null, avatarKey: null }))
              }
            />

            <R2Uploader
              purpose="CV_PDF"
              label="Active Resume / CV PDF"
              accept="application/pdf"
              maxLabel="Max 5 MB · PDF Only"
              currentUrl={form.cvPdfUrl}
              currentFilename={form.cvFileName}
              onUploaded={({ publicUrl, objectKey, originalFilename }) =>
                setForm((prev) => ({
                  ...prev,
                  cvPdfUrl: publicUrl,
                  cvPdfKey: objectKey,
                  cvFileName: originalFilename,
                }))
              }
              onClear={() =>
                setForm((prev) => ({
                  ...prev,
                  cvPdfUrl: null,
                  cvPdfKey: null,
                  cvFileName: null,
                }))
              }
            />
          </div>

          <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-6 space-y-3">
            <h2 className="text-sm font-bold text-[#F8FAFC]">
              Hero Floating Badge Chips
            </h2>
            {form.heroFloatingChips.map((chip, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  value={chip.label}
                  onChange={(e) => {
                    const next = [...form.heroFloatingChips];
                    next[idx] = { ...chip, label: e.target.value };
                    setForm({ ...form, heroFloatingChips: next });
                  }}
                  className="flex-1 rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
                />
                <span className="font-mono text-[10px] text-[#64748B]">
                  {chip.position}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}
