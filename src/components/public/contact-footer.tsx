"use client";

import * as React from "react";
import { FileDown, MessageSquare } from "lucide-react";
import type { SiteSettingsDTO } from "@/lib/default-data";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";

export function ContactFooter({
  settings,
  onOpenContact,
}: {
  settings: SiteSettingsDTO;
  onOpenContact: () => void;
}) {
  return (
    <footer id="contact" className="border-t border-white/[0.06] py-20 sm:py-24">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 text-center">
        <SectionHeading
          title={settings.contactTitle}
          subtitle={settings.contactSubtitle}
          tone="SKY"
        />

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a href={`mailto:${settings.email}`}>
            <Button variant="primary" size="md">
              {settings.email}
            </Button>
          </a>
          <Button variant="glass" size="md" onClick={onOpenContact}>
            <MessageSquare className="h-4 w-4 text-[#38BDF8]" />
            Send Inquiry
          </Button>
          {settings.githubUrl && (
            <a href={settings.githubUrl} target="_blank" rel="noreferrer">
              <Button variant="glass" size="md">
                GitHub
              </Button>
            </a>
          )}
          {settings.linkedinUrl && (
            <a href={settings.linkedinUrl} target="_blank" rel="noreferrer">
              <Button variant="glass" size="md">
                LinkedIn
              </Button>
            </a>
          )}
          {settings.cvPdfUrl && (
            <a href={settings.cvPdfUrl} target="_blank" rel="noreferrer">
              <Button variant="mint" size="md">
                <FileDown className="h-4 w-4" />
                Resume PDF
              </Button>
            </a>
          )}
        </div>

        <p className="mt-12 font-mono text-[11px] text-[#64748B]">
          {settings.footerCopyright}
        </p>
      </div>
    </footer>
  );
}
