"use client";

import * as React from "react";
import type { HomePortfolioPayload } from "@/lib/default-data";
import { AdaptiveNavbar } from "./adaptive-navbar";
import { HeroStage } from "./hero-stage";
import { AboutJourney } from "./about-journey";
import { SkillsSection } from "./skills-section";
import { ProjectsSection } from "./projects-section";
import { CertificatesSection } from "./certificates-section";
import { ContactFooter } from "./contact-footer";
import { ContactModal } from "./contact-modal";

export function PortfolioHomeClient({
  data,
}: {
  data: HomePortfolioPayload;
}) {
  const [contactOpen, setContactOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F8FAFC]">
      <AdaptiveNavbar brandName={data.settings.brandName} />
      <main>
        <HeroStage
          settings={data.settings}
          onOpenContact={() => setContactOpen(true)}
        />
        <AboutJourney settings={data.settings} milestones={data.milestones} />
        <SkillsSection categories={data.skillCategories} />
        <ProjectsSection projects={data.projects} />
        <CertificatesSection certificates={data.certificates} />
      </main>
      <ContactFooter
        settings={data.settings}
        onOpenContact={() => setContactOpen(true)}
      />
      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        ownerEmail={data.settings.email}
      />
    </div>
  );
}
