"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Trash2, ExternalLink, Award, Loader2 } from "lucide-react";
import type { CertificateDTO } from "@/lib/default-data";
import type { Tone } from "@/components/ui/accent-pill";
import { AccentPill } from "@/components/ui/accent-pill";
import { Button } from "@/components/ui/button";
import { R2Uploader } from "./r2-uploader";
import { buildLinkedInAddCertificateUrl } from "@/lib/linkedin";
import {
  deleteCertificateAction,
  saveCertificateAction,
} from "@/actions/portfolio";
import { useToast } from "@/components/ui/toast";

const EMPTY_CERTIFICATE: CertificateDTO = {
  id: "",
  title: "",
  badgeLabel: "CERTIFIED",
  badgeTone: "SKY",
  yearLabel: "2026",
  issueYear: 2026,
  issueMonth: 5,
  issuer: "",
  credentialId: "",
  credentialUrl: "",
  imageUrl: null,
  imageKey: null,
  sortOrder: 1,
  isPublished: true,
};

export function CertificatesManager({
  initialCertificates,
}: {
  initialCertificates: CertificateDTO[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState<CertificateDTO>({
    ...EMPTY_CERTIFICATE,
    sortOrder: initialCertificates.length + 1,
  });

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const isExisting = Boolean(form.id && !form.id.startsWith("cert-"));
      await saveCertificateAction({
        ...form,
        id: isExisting ? form.id : undefined,
      });
      toast.push("success", "Certificate saved & synced.");
      setForm({
        ...EMPTY_CERTIFICATE,
        sortOrder: initialCertificates.length + 1,
      });
      router.refresh();
    } catch (err) {
      toast.push("error", err instanceof Error ? err.message : "Failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#F8FAFC]">
          Certificates &amp; Awards
        </h1>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Upload certificate scans to Cloudflare R2 and launch 1-click pre-filled
          LinkedIn{" "}
          <code className="text-[#38BDF8]">Licenses &amp; Certifications</code>{" "}
          URLs.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#F8FAFC]">
            {form.id ? "Edit Certificate" : "Add Certificate / Award"}
          </h2>
          {form.id && (
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...EMPTY_CERTIFICATE,
                  sortOrder: initialCertificates.length + 1,
                })
              }
              className="font-mono text-[11px] text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
            >
              Reset Form
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            required
            placeholder="Title (e.g. LKS Cloud Computing)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
          />
          <input
            required
            placeholder="Badge (e.g. RUNNER-UP · PROVINSI)"
            value={form.badgeLabel}
            onChange={(e) => setForm({ ...form, badgeLabel: e.target.value })}
            className="rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            required
            placeholder="Issuer (e.g. Puspresnas)"
            value={form.issuer}
            onChange={(e) => setForm({ ...form, issuer: e.target.value })}
            className="sm:col-span-2 rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
          />
          <input
            required
            placeholder="Year Label (2026)"
            value={form.yearLabel}
            onChange={(e) => setForm({ ...form, yearLabel: e.target.value })}
            className="rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
          />
          <select
            value={form.badgeTone}
            onChange={(e) =>
              setForm({ ...form, badgeTone: e.target.value as Tone })
            }
            className="rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
          >
            <option value="SKY">Sky</option>
            <option value="MINT">Mint</option>
            <option value="CORAL">Coral</option>
          </select>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            type="number"
            placeholder="Issue Year (2026)"
            value={form.issueYear ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                issueYear: e.target.value ? Number(e.target.value) : null,
              })
            }
            className="rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
          />
          <input
            type="number"
            min={1}
            max={12}
            placeholder="Issue Month (1-12)"
            value={form.issueMonth ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                issueMonth: e.target.value ? Number(e.target.value) : null,
              })
            }
            className="rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
          />
          <input
            placeholder="Credential ID (optional)"
            value={form.credentialId ?? ""}
            onChange={(e) => setForm({ ...form, credentialId: e.target.value })}
            className="rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
          />
          <input
            type="url"
            placeholder="Verification URL (optional)"
            value={form.credentialUrl ?? ""}
            onChange={(e) =>
              setForm({ ...form, credentialUrl: e.target.value })
            }
            className="rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3 py-2 text-xs text-[#F8FAFC]"
          />
        </div>

        <R2Uploader
          purpose="CERTIFICATE_IMAGE"
          label="Certificate Image / Scan (Optional)"
          accept="image/webp,image/png,image/jpeg,image/avif"
          maxLabel="Max 3 MB · WebP/PNG/JPG/AVIF"
          currentUrl={form.imageUrl}
          onUploaded={({ publicUrl, objectKey }) =>
            setForm((prev) => ({
              ...prev,
              imageUrl: publicUrl,
              imageKey: objectKey,
            }))
          }
          onClear={() =>
            setForm((prev) => ({
              ...prev,
              imageUrl: null,
              imageKey: null,
            }))
          }
        />

        <Button type="submit" variant="primary" size="sm" disabled={saving}>
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          {form.id ? "Update Certificate" : "Save Certificate"}
        </Button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {initialCertificates.map((cert) => {
          const linkedInUrl = buildLinkedInAddCertificateUrl({
            name: cert.title,
            organizationName: cert.issuer,
            issueYear: cert.issueYear,
            issueMonth: cert.issueMonth,
            certId: cert.credentialId,
            certUrl: cert.credentialUrl || cert.imageUrl,
          });
          return (
            <div
              key={cert.id}
              className="flex flex-col justify-between overflow-hidden rounded-[16px] border border-white/[0.08] bg-[#131722] p-5 space-y-4"
            >
              <div>
                {cert.imageUrl && (
                  <div className="relative mb-4 aspect-[16/10] w-full overflow-hidden rounded-[10px] border border-white/[0.08] bg-[#0B0E14]">
                    <Image
                      src={cert.imageUrl}
                      alt={cert.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <AccentPill tone={cert.badgeTone}>
                    {cert.badgeLabel}
                  </AccentPill>
                  <span className="font-mono text-[11px] text-[#64748B]">
                    {cert.yearLabel}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-[#F8FAFC]">
                  {cert.title}
                </h3>
                <p className="mt-1 text-xs text-[#94A3B8]">{cert.issuer}</p>
              </div>

              <div className="space-y-2 border-t border-white/[0.06] pt-3">
                <a
                  href={linkedInUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-2 text-xs font-medium text-[#38BDF8] hover:bg-[#38BDF8]/20"
                >
                  <Award className="h-3.5 w-3.5" />
                  Add to LinkedIn Profile
                  <ExternalLink className="h-3 w-3" />
                </a>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setForm(cert)}
                    className="font-mono text-xs text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                  >
                    Edit
                  </button>
                  {!cert.id.startsWith("cert-") && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCertificateAction(cert.id);
                        toast.push("success", "Certificate deleted.");
                        router.refresh();
                      }}
                      className="text-[#64748B] hover:text-[#FB7185] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
