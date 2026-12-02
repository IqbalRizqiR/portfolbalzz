"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Save, Sparkles, RefreshCw, KeyRound, Loader2 } from "lucide-react";
import type { SiteSettingsDTO } from "@/lib/default-data";
import { Button } from "@/components/ui/button";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { R2Uploader } from "./r2-uploader";
import {
  saveSiteSettingsAction,
  updateAdminPasswordAction,
} from "@/actions/portfolio";
import { useToast } from "@/components/ui/toast";

export function SettingsManager({
  initialSettings,
  cacheHealth,
}: {
  initialSettings: SiteSettingsDTO;
  cacheHealth: {
    configured: boolean;
    connected: boolean;
    latencyMs: number | null;
    hits: number;
    misses: number;
  };
}) {
  const router = useRouter();
  const toast = useToast();

  const [form, setForm] = React.useState({
    brandName: initialSettings.brandName,
    openToWork: initialSettings.openToWork,
    contactTitle: initialSettings.contactTitle,
    contactSubtitle: initialSettings.contactSubtitle,
    githubUrl: initialSettings.githubUrl,
    linkedinUrl: initialSettings.linkedinUrl,
    footerCopyright: initialSettings.footerCopyright,
    metaTitle: initialSettings.metaTitle,
    metaTitleTemplate: initialSettings.metaTitleTemplate,
    metaDescription: initialSettings.metaDescription,
    metaKeywords: initialSettings.metaKeywords,
    ogImageUrl: initialSettings.ogImageUrl,
    ogImageKey: initialSettings.ogImageKey,
    canonicalBaseUrl: initialSettings.canonicalBaseUrl,
    twitterHandle: initialSettings.twitterHandle ?? "",
    deployWebhookUrl: initialSettings.deployWebhookUrl ?? "",
    deployRegion: initialSettings.deployRegion,
    lastDeploySha: initialSettings.lastDeploySha,
  });

  const [saving, setSaving] = React.useState(false);
  const [aiSeoLoading, setAiSeoLoading] = React.useState(false);
  const [purging, setPurging] = React.useState(false);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [changingPass, setChangingPass] = React.useState(false);

  async function generateSeo() {
    setAiSeoLoading(true);
    try {
      const res = await fetch("/api/admin/ai/seo-meta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${initialSettings.ownerName} (${form.brandName})`,
          context: `${initialSettings.heroHeadline}\n${initialSettings.heroDescription}`,
          entityType: "SiteSettings",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gemini SEO failed.");
      setForm((prev) => ({
        ...prev,
        metaTitle: data.metaTitle,
        metaDescription: data.metaDescription,
        metaKeywords: data.metaKeywords,
      }));
      toast.push("success", "Gemini generated global SEO metadata.");
    } catch (err) {
      toast.push("error", err instanceof Error ? err.message : "AI failed.");
    } finally {
      setAiSeoLoading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettingsAction(form);
      toast.push("success", "Site & SEO settings saved + cache invalidated.");
      router.refresh();
    } catch (err) {
      toast.push(
        "error",
        err instanceof Error ? err.message : "Failed to save settings."
      );
    } finally {
      setSaving(false);
    }
  }

  async function flushCache() {
    setPurging(true);
    try {
      const res = await fetch("/api/admin/cache/purge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ triggerWebhook: true }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.push("success", "Upstash Redis flushed & Next.js revalidated.");
      router.refresh();
    } catch (err) {
      toast.push("error", err instanceof Error ? err.message : "Purge failed.");
    } finally {
      setPurging(false);
    }
  }

  async function handlePasswordUpdate(e: React.FormEvent) {
    e.preventDefault();
    setChangingPass(true);
    try {
      await updateAdminPasswordAction({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      toast.push("success", "Admin password updated.");
    } catch (err) {
      toast.push(
        "error",
        err instanceof Error ? err.message : "Could not update password."
      );
    } finally {
      setChangingPass(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F8FAFC]">
            Site, SEO &amp; Deployments
          </h1>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Manage brand name, global SEO meta, OG images, Upstash Redis cache,
            and admin security.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          disabled={saving}
          onClick={handleSave}
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Settings
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Global Brand & SEO */}
        <form
          onSubmit={handleSave}
          className="xl:col-span-7 rounded-[16px] border border-white/[0.08] bg-[#131722] p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <h2 className="text-base font-bold text-[#F8FAFC]">
              Brand, Socials &amp; Global SEO
            </h2>
            <Button
              variant="glass"
              size="sm"
              disabled={aiSeoLoading}
              onClick={generateSeo}
            >
              {aiSeoLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
              )}
              AI SEO Meta
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                BRAND NAME
              </label>
              <input
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                CANONICAL BASE URL
              </label>
              <input
                type="url"
                value={form.canonicalBaseUrl}
                onChange={(e) =>
                  setForm({ ...form, canonicalBaseUrl: e.target.value })
                }
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 font-mono text-xs text-[#38BDF8]"
              />
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
              META TITLE ({form.metaTitle.length}/100)
            </label>
            <input
              value={form.metaTitle}
              onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
              className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-sm text-[#F8FAFC]"
            />
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
              META DESCRIPTION ({form.metaDescription.length}/220)
            </label>
            <textarea
              rows={3}
              value={form.metaDescription}
              onChange={(e) =>
                setForm({ ...form, metaDescription: e.target.value })
              }
              className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] p-3 text-xs text-[#F8FAFC]"
            />
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
              KEYWORDS (COMMA SEPARATED)
            </label>
            <input
              value={form.metaKeywords.join(", ")}
              onChange={(e) =>
                setForm({
                  ...form,
                  metaKeywords: e.target.value
                    .split(",")
                    .map((k) => k.trim())
                    .filter(Boolean),
                })
              }
              className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
            />
          </div>

          <R2Uploader
            purpose="OG_IMAGE"
            label="Default OpenGraph Banner (Optional — Overrides Dynamic OG)"
            accept="image/png,image/jpeg,image/webp"
            maxLabel="Max 2 MB · 1200x630 recommended"
            currentUrl={form.ogImageUrl}
            onUploaded={({ publicUrl, objectKey }) =>
              setForm((prev) => ({
                ...prev,
                ogImageUrl: publicUrl,
                ogImageKey: objectKey,
              }))
            }
            onClear={() =>
              setForm((prev) => ({
                ...prev,
                ogImageUrl: null,
                ogImageKey: null,
              }))
            }
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                GITHUB URL
              </label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) =>
                  setForm({ ...form, githubUrl: e.target.value })
                }
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                LINKEDIN PROFILE URL
              </label>
              <input
                type="url"
                value={form.linkedinUrl}
                onChange={(e) =>
                  setForm({ ...form, linkedinUrl: e.target.value })
                }
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
              />
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
              FOOTER COPYRIGHT LINE
            </label>
            <input
              value={form.footerCopyright}
              onChange={(e) =>
                setForm({ ...form, footerCopyright: e.target.value })
              }
              className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
            />
          </div>

          <ToggleSwitch
            label="Master Open-to-Work Status"
            checked={form.openToWork}
            onChange={(val) => setForm({ ...form, openToWork: val })}
          />
        </form>

        {/* Right: Cache Inspector & Security */}
        <div className="xl:col-span-5 space-y-5">
          <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#F8FAFC]">
              Upstash Redis &amp; Deploy Webhook
            </h2>

            <div className="rounded-[12px] border border-white/[0.06] bg-[#0B0E14] p-4 font-mono text-xs space-y-1.5 text-[#94A3B8]">
              <div>
                status:{" "}
                <span className="text-[#34D399]">
                  {cacheHealth.connected
                    ? `CONNECTED (${cacheHealth.latencyMs}ms)`
                    : cacheHealth.configured
                    ? "UNREACHABLE"
                    : "NOT CONFIGURED"}
                </span>
              </div>
              <div>hits: {cacheHealth.hits}</div>
              <div>misses: {cacheHealth.misses}</div>
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase text-[#94A3B8]">
                DEPLOY WEBHOOK URL (OPTIONAL)
              </label>
              <input
                type="url"
                value={form.deployWebhookUrl}
                onChange={(e) =>
                  setForm({ ...form, deployWebhookUrl: e.target.value })
                }
                placeholder="https://api.vercel.com/v1/integrations/deploy/..."
                className="mt-1 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
              />
            </div>

            <Button
              variant="glass"
              size="md"
              className="w-full"
              disabled={purging}
              onClick={flushCache}
            >
              <RefreshCw className={purging ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
              Flush Redis Cache &amp; Trigger Deploy
            </Button>
          </div>

          <form
            onSubmit={handlePasswordUpdate}
            className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-6 space-y-3"
          >
            <h2 className="text-base font-bold text-[#F8FAFC]">
              Rotate Admin Password
            </h2>
            <input
              type="password"
              required
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
            />
            <input
              type="password"
              required
              minLength={10}
              placeholder="New strong password (min 10 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
            />
            <Button
              type="submit"
              variant="glass"
              size="sm"
              disabled={changingPass}
            >
              <KeyRound className="h-3.5 w-3.5 text-[#38BDF8]" />
              {changingPass ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
