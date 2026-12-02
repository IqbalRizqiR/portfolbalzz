"use client";

import * as React from "react";
import Image from "next/image";
import { ExternalLink, Maximize2 } from "lucide-react";
import type { CertificateDTO } from "@/lib/default-data";
import { SectionHeading } from "@/components/ui/section-heading";
import { AccentPill } from "@/components/ui/accent-pill";
import { Modal } from "@/components/ui/modal";

export function CertificatesSection({
  certificates,
}: {
  certificates: CertificateDTO[];
}) {
  const [previewCert, setPreviewCert] = React.useState<CertificateDTO | null>(
    null
  );

  return (
    <section id="certificates" className="py-20 sm:py-24">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <SectionHeading
          title="Certificates & Achievements"
          subtitle="Cloud computing awards, infrastructure competitions, and verified credentials."
          tone="CORAL"
        />

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="flex flex-col justify-between overflow-hidden rounded-[16px] border border-white/[0.08] bg-[#131722] p-5"
            >
              <div>
                {cert.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setPreviewCert(cert)}
                    aria-label={`Preview certificate ${cert.title}`}
                    className="group relative mb-4 block aspect-[16/10] w-full overflow-hidden rounded-[10px] border border-white/[0.08] bg-[#0B0E14] cursor-pointer"
                  >
                    <Image
                      src={cert.imageUrl}
                      alt={cert.title}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-[#0B0E14]/85 border border-white/[0.15] px-2.5 py-1 font-mono text-[10px] text-[#F8FAFC] opacity-90 group-hover:border-[#38BDF8]/50">
                      <Maximize2 className="h-3 w-3 text-[#38BDF8]" />
                      View
                    </span>
                  </button>
                )}

                <div className="flex items-center justify-between gap-2">
                  <AccentPill tone={cert.badgeTone}>
                    {cert.badgeLabel}
                  </AccentPill>
                  <span className="font-mono text-[11px] text-[#64748B]">
                    {cert.yearLabel}
                  </span>
                </div>

                <h3 className="mt-4 text-[16px] font-bold leading-snug text-[#F8FAFC]">
                  {cert.title}
                </h3>

                <p className="mt-2 text-xs text-[#94A3B8]">{cert.issuer}</p>
              </div>

              {cert.credentialUrl && (
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#38BDF8] hover:underline"
                >
                  Verify Credential
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        title={previewCert?.title ?? "Certificate"}
        subtitle={previewCert?.issuer}
        className="max-w-3xl"
      >
        {previewCert?.imageUrl && (
          <div className="space-y-4">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-white/[0.08] bg-[#0B0E14]">
              <Image
                src={previewCert.imageUrl}
                alt={previewCert.title}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
            {previewCert.credentialUrl && (
              <div className="flex justify-end">
                <a
                  href={previewCert.credentialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-[#38BDF8] hover:underline"
                >
                  Open Official Verification
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        )}
      </Modal>
    </section>
  );
}
