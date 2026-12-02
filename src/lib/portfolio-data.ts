import { prisma } from "./prisma";
import { isDatabaseConfigured } from "./env";
import { CACHE_KEYS, CACHE_TTL_SECONDS, withRedisCache } from "./cache";
import {
  DEFAULT_PORTFOLIO_DATA,
  DEFAULT_SETTINGS,
  type AboutStat,
  type ArchitectureNode,
  type CertificateDTO,
  type FloatingChip,
  type HomePortfolioPayload,
  type JourneyMilestoneDTO,
  type ProjectDTO,
  type SiteSettingsDTO,
  type SkillCategoryDTO,
} from "./default-data";
import type {
  Certificate as PrismaCertificate,
  JourneyMilestone as PrismaMilestone,
  Project as PrismaProject,
  SiteSettings as PrismaSiteSettings,
  Skill as PrismaSkill,
  SkillCategory as PrismaSkillCategory,
} from "@/generated/prisma/client";

function asJsonArray<T>(val: unknown, fallback: T[]): T[] {
  return Array.isArray(val) ? (val as T[]) : fallback;
}

export function mapSiteSettings(row: PrismaSiteSettings): SiteSettingsDTO {
  return {
    id: row.id,
    brandName: row.brandName,
    ownerName: row.ownerName,
    ownerInitials: row.ownerInitials,
    roleTitle: row.roleTitle,
    location: row.location,
    timezone: row.timezone,
    email: row.email,
    openToWork: row.openToWork,
    availabilityLabel: row.availabilityLabel,
    avatarUrl: row.avatarUrl,
    avatarKey: row.avatarKey,
    cvPdfUrl: row.cvPdfUrl,
    cvPdfKey: row.cvPdfKey,
    cvFileName: row.cvFileName,
    heroHeadline: row.heroHeadline,
    heroDescription: row.heroDescription,
    heroPrimaryCta: row.heroPrimaryCta,
    heroSecondaryCta: row.heroSecondaryCta,
    heroCodeFilename: row.heroCodeFilename,
    heroCodeSnippet: row.heroCodeSnippet,
    heroFloatingChips: asJsonArray<FloatingChip>(
      row.heroFloatingChips,
      DEFAULT_SETTINGS.heroFloatingChips
    ),
    aboutSectionTitle: row.aboutSectionTitle,
    aboutSectionSubtitle: row.aboutSectionSubtitle,
    aboutHeading: row.aboutHeading,
    aboutBioParagraphs: asJsonArray<string>(
      row.aboutBioParagraphs,
      DEFAULT_SETTINGS.aboutBioParagraphs
    ),
    aboutStats: asJsonArray<AboutStat>(
      row.aboutStats,
      DEFAULT_SETTINGS.aboutStats
    ),
    contactTitle: row.contactTitle,
    contactSubtitle: row.contactSubtitle,
    githubUrl: row.githubUrl,
    linkedinUrl: row.linkedinUrl,
    footerCopyright: row.footerCopyright,
    metaTitle: row.metaTitle,
    metaTitleTemplate: row.metaTitleTemplate,
    metaDescription: row.metaDescription,
    metaKeywords: row.metaKeywords,
    ogImageUrl: row.ogImageUrl,
    ogImageKey: row.ogImageKey,
    canonicalBaseUrl: row.canonicalBaseUrl,
    twitterHandle: row.twitterHandle,
    deployWebhookUrl: row.deployWebhookUrl,
    deployRegion: row.deployRegion,
    lastDeploySha: row.lastDeploySha,
    lastDeployedAt: row.lastDeployedAt.toISOString(),
  };
}

export function mapProject(row: PrismaProject): ProjectDTO {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    statusBadge: row.statusBadge,
    statusTone: row.statusTone,
    category: row.category,
    shortSummary: row.shortSummary,
    techStack: row.techStack,
    telemetryTag: row.telemetryTag,
    telemetrySnippet: row.telemetrySnippet,
    coverImageUrl: row.coverImageUrl,
    coverImageKey: row.coverImageKey,
    liveUrl: row.liveUrl,
    repoUrl: row.repoUrl,
    status: row.status,
    isFeaturedOnHome: row.isFeaturedOnHome,
    hasCaseStudy: row.hasCaseStudy,
    sortOrder: row.sortOrder,
    caseStudyEyebrow: row.caseStudyEyebrow,
    caseStudyTitle: row.caseStudyTitle,
    caseStudySubtitle: row.caseStudySubtitle,
    clientName: row.clientName,
    role: row.role,
    timeline: row.timeline,
    architectureNodes: asJsonArray<ArchitectureNode>(row.architectureNodes, []),
    devopsLayerStack: row.devopsLayerStack,
    appDecisions: row.appDecisions,
    infraDecisions: row.infraDecisions,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
    linkedinPostDraft: row.linkedinPostDraft,
    lastSharedToLinkedinAt: row.lastSharedToLinkedinAt?.toISOString() ?? null,
  };
}

export function mapMilestone(row: PrismaMilestone): JourneyMilestoneDTO {
  return {
    id: row.id,
    yearLabel: row.yearLabel,
    title: row.title,
    description: row.description,
    accentTone: row.accentTone,
    isHighlighted: row.isHighlighted,
    sortOrder: row.sortOrder,
    isPublished: row.isPublished,
  };
}

export function mapSkillCategory(
  row: PrismaSkillCategory & { skills: PrismaSkill[] }
): SkillCategoryDTO {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sortOrder: row.sortOrder,
    skills: row.skills.map((s) => ({
      id: s.id,
      categoryId: s.categoryId,
      name: s.name,
      accentTone: s.accentTone,
      sortOrder: s.sortOrder,
      isVisible: s.isVisible,
    })),
  };
}

export function mapCertificate(row: PrismaCertificate): CertificateDTO {
  return {
    id: row.id,
    title: row.title,
    badgeLabel: row.badgeLabel,
    badgeTone: row.badgeTone,
    yearLabel: row.yearLabel,
    issueYear: row.issueYear,
    issueMonth: row.issueMonth,
    issuer: row.issuer,
    credentialId: row.credentialId,
    credentialUrl: row.credentialUrl,
    imageUrl: row.imageUrl,
    imageKey: row.imageKey,
    sortOrder: row.sortOrder,
    isPublished: row.isPublished,
  };
}

export async function getSiteSettings(): Promise<SiteSettingsDTO> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_SETTINGS;
  }

  return withRedisCache(
    CACHE_KEYS.settings,
    CACHE_TTL_SECONDS.settings,
    async () => {
      try {
        const row = await prisma.siteSettings.findUnique({
          where: { id: "default" },
        });
        return row ? mapSiteSettings(row) : DEFAULT_SETTINGS;
      } catch (err) {
        console.warn("[portfolio-data:getSiteSettings] fallback:", err);
        return DEFAULT_SETTINGS;
      }
    }
  );
}

export async function getHomeData(): Promise<HomePortfolioPayload> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_PORTFOLIO_DATA;
  }

  return withRedisCache(CACHE_KEYS.home, CACHE_TTL_SECONDS.home, async () => {
    try {
      const [settingsRow, projects, milestones, skillCategories, certificates] =
        await Promise.all([
          prisma.siteSettings.findUnique({ where: { id: "default" } }),
          prisma.project.findMany({
            where: { status: "PUBLISHED", isFeaturedOnHome: true },
            orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          }),
          prisma.journeyMilestone.findMany({
            where: { isPublished: true },
            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          }),
          prisma.skillCategory.findMany({
            orderBy: { sortOrder: "asc" },
            include: {
              skills: {
                where: { isVisible: true },
                orderBy: { sortOrder: "asc" },
              },
            },
          }),
          prisma.certificate.findMany({
            where: { isPublished: true },
            orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          }),
        ]);

      return {
        settings: settingsRow ? mapSiteSettings(settingsRow) : DEFAULT_SETTINGS,
        projects: projects.map(mapProject),
        milestones: milestones.map(mapMilestone),
        skillCategories: skillCategories.map(mapSkillCategory),
        certificates: certificates.map(mapCertificate),
      };
    } catch (err) {
      console.warn("[portfolio-data:getHomeData] fallback:", err);
      return DEFAULT_PORTFOLIO_DATA;
    }
  });
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectDTO | null> {
  if (!isDatabaseConfigured()) {
    return (
      DEFAULT_PORTFOLIO_DATA.projects.find(
        (p) => p.slug === slug && p.status === "PUBLISHED"
      ) ?? null
    );
  }

  return withRedisCache(
    CACHE_KEYS.project(slug),
    CACHE_TTL_SECONDS.project,
    async () => {
      try {
        const row = await prisma.project.findFirst({
          where: { slug, status: "PUBLISHED" },
        });
        return row ? mapProject(row) : null;
      } catch (err) {
        console.warn(`[portfolio-data:getProjectBySlug:${slug}] fallback:`, err);
        return (
          DEFAULT_PORTFOLIO_DATA.projects.find((p) => p.slug === slug) ?? null
        );
      }
    }
  );
}

export async function getPublishedProjectSlugs(): Promise<string[]> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_PORTFOLIO_DATA.projects
      .filter((p) => p.hasCaseStudy)
      .map((p) => p.slug);
  }
  try {
    const rows = await prisma.project.findMany({
      where: { status: "PUBLISHED", hasCaseStudy: true },
      select: { slug: true },
    });
    return rows.map((r) => r.slug);
  } catch {
    return DEFAULT_PORTFOLIO_DATA.projects
      .filter((p) => p.hasCaseStudy)
      .map((p) => p.slug);
  }
}
