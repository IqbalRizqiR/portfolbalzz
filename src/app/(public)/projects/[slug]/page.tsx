import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ArrowDown, ExternalLink, Code2 } from "lucide-react";
import {
  getProjectBySlug,
  getPublishedProjectSlugs,
  getSiteSettings,
} from "@/lib/portfolio-data";
import { AdaptiveNavbar } from "@/components/public/adaptive-navbar";
import { TONE_STYLES } from "@/components/ui/accent-pill";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await getPublishedProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return { title: "Case Study Not Found" };
  }

  const metaTitle = project.metaTitle || project.caseStudyTitle || project.title;
  const metaDescription =
    project.metaDescription ||
    project.caseStudySubtitle ||
    project.shortSummary;
  const images = project.coverImageUrl
    ? [{ url: project.coverImageUrl, alt: project.title }]
    : undefined;

  return {
    title: metaTitle,
    description: metaDescription,
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      ...(images ? { images } : {}),
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, settings] = await Promise.all([
    getProjectBySlug(slug),
    getSiteSettings(),
  ]);

  if (!project) {
    notFound();
  }

  const title = project.caseStudyTitle || project.title;
  const subtitle = project.caseStudySubtitle || project.shortSummary;
  const eyebrow = project.caseStudyEyebrow || "CASE STUDY";

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F8FAFC]">
      <AdaptiveNavbar
        brandName={settings.brandName}
        alwaysGlass
        activeSection="Projects"
      />

      <main className="mx-auto max-w-[1060px] px-5 sm:px-8 pt-28 sm:pt-36 pb-24">
        {/* Centered Case Study Header */}
        <div className="mx-auto max-w-3xl text-center">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#38BDF8] hover:text-[#7DD3FC]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            BACK TO PROJECTS / {eyebrow}
          </Link>

          <h1 className="mt-5 text-[32px] sm:text-[44px] font-bold leading-[1.15] tracking-[-0.025em] text-[#F8FAFC]">
            {title}
          </h1>

          <div className="mx-auto mt-4 h-[3px] w-10 rounded-full bg-[#38BDF8]" />

          <p className="mt-4 text-[15px] leading-[1.68] text-[#94A3B8]">
            {subtitle}
          </p>

          {(project.liveUrl || project.repoUrl) && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noreferrer">
                  <Button variant="primary" size="sm">
                    Live System
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </a>
              )}
              {project.repoUrl && (
                <a href={project.repoUrl} target="_blank" rel="noreferrer">
                  <Button variant="glass" size="sm">
                    <Code2 className="h-3.5 w-3.5" />
                    Source Repository
                  </Button>
                </a>
              )}
            </div>
          )}
        </div>

        {/* 4-Column Metadata Bar */}
        <div className="mt-12 grid grid-cols-2 gap-4 rounded-[16px] border border-white/[0.08] bg-[#131722] p-5 sm:p-6 md:grid-cols-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
              CLIENT
            </div>
            <div className="mt-1.5 text-sm font-semibold text-[#F8FAFC]">
              {project.clientName || "Independent / R&D"}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
              ROLE
            </div>
            <div className="mt-1.5 text-sm font-semibold text-[#F8FAFC]">
              {project.role || "Lead Engineer"}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
              TIMELINE
            </div>
            <div className="mt-1.5 text-sm font-semibold text-[#34D399]">
              {project.timeline || "Production"}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
              STACK
            </div>
            <div className="mt-1.5 text-sm font-semibold text-[#38BDF8]">
              {project.techStack.join(" · ")}
            </div>
          </div>
        </div>

        {/* System Architecture Flow Card */}
        {project.architectureNodes.length > 0 && (
          <section className="mt-8 rounded-[18px] border border-white/[0.08] bg-[#131722] p-6 sm:p-8">
            <div className="text-center">
              <h2 className="text-xl font-bold text-[#F8FAFC]">
                System Architecture Flow
              </h2>
              <div className="mx-auto mt-2.5 h-[3px] w-8 rounded-full bg-[#34D399]" />
            </div>

            <div className="mt-8 flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
              {project.architectureNodes.map((node, index) => {
                const tone = TONE_STYLES[node.tone ?? "SKY"] ?? TONE_STYLES.SKY;
                return (
                  <div
                    key={index}
                    className="flex flex-1 flex-col items-center gap-3 lg:flex-row"
                  >
                    <div
                      className={cn(
                        "w-full flex-1 rounded-[14px] border p-4 transition-colors",
                        node.highlighted
                          ? "border-[#38BDF8]/60 bg-[#0B0E14] shadow-[0_0_24px_rgba(56,189,248,0.12)]"
                          : "border-white/[0.08] bg-[#0B0E14]/90"
                      )}
                    >
                      <div className={cn("font-mono text-[10px] uppercase", tone.text)}>
                        {node.step}
                      </div>
                      <div className="mt-1.5 text-sm font-bold text-[#F8FAFC]">
                        {node.title}
                      </div>
                      <div className="mt-1 text-xs text-[#64748B]">
                        {node.subtitle}
                      </div>
                    </div>

                    {index < project.architectureNodes.length - 1 && (
                      <>
                        <ArrowRight className="hidden h-4 w-4 shrink-0 text-[#64748B] lg:block" />
                        <ArrowDown className="h-4 w-4 shrink-0 text-[#64748B] lg:hidden" />
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {project.devopsLayerStack && (
              <div className="mt-6 flex flex-col gap-2 rounded-[12px] border border-[#34D399]/25 bg-[#34D399]/[0.07] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#34D399]">
                  DEVOPS & INFRASTRUCTURE LAYER
                </span>
                <span className="font-mono text-xs text-[#CBD5E1]">
                  {project.devopsLayerStack}
                </span>
              </div>
            )}
          </section>
        )}

        {/* 2-Column Technical Highlights */}
        {(project.appDecisions.length > 0 || project.infraDecisions.length > 0) && (
          <section className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-6">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#38BDF8]">
                APPLICATION LAYER
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-[1.65] text-[#CBD5E1]">
                {project.appDecisions.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[16px] border border-white/[0.08] bg-[#131722] p-6">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#34D399]">
                INFRASTRUCTURE & SCALABILITY
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-[1.65] text-[#CBD5E1]">
                {project.infraDecisions.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#34D399]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
