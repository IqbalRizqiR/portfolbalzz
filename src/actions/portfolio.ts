"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { invalidatePortfolioCache } from "@/lib/cache";
import { prisma } from "@/lib/prisma";
import { deleteR2Object } from "@/lib/storage/r2";
import {
  aboutContentSchema,
  certificateSchema,
  journeyInputSchema,
  profileSettingsSchema,
  projectInputSchema,
  siteSettingsSchema,
  skillCategorySchema,
  skillSchema,
} from "@/lib/validators/portfolio";

// ---------------------------------------------------------------------------
// PROJECTS & CASE STUDIES
// ---------------------------------------------------------------------------

export async function saveProjectAction(raw: unknown) {
  await requireAdmin();
  const data = projectInputSchema.parse(raw);

  const normalizedCoverUrl = data.coverImageUrl || null;
  const normalizedLiveUrl = data.liveUrl || null;
  const normalizedRepoUrl = data.repoUrl || null;

  let previousSlug: string | null = null;
  let supersededCoverKey: string | null = null;

  if (data.id) {
    const existing = await prisma.project.findUnique({
      where: { id: data.id },
      select: { slug: true, coverImageKey: true },
    });
    if (existing) {
      if (existing.slug !== data.slug) previousSlug = existing.slug;
      if (
        existing.coverImageKey &&
        existing.coverImageKey !== (data.coverImageKey ?? null)
      ) {
        supersededCoverKey = existing.coverImageKey;
      }
    }
  }

  const payload = {
    slug: data.slug,
    title: data.title,
    statusBadge: data.statusBadge,
    statusTone: data.statusTone,
    category: data.category,
    shortSummary: data.shortSummary,
    techStack: data.techStack,
    telemetryTag: data.telemetryTag || null,
    telemetrySnippet: data.telemetrySnippet || null,
    coverImageUrl: normalizedCoverUrl,
    coverImageKey: data.coverImageKey || null,
    liveUrl: normalizedLiveUrl,
    repoUrl: normalizedRepoUrl,
    status: data.status,
    isFeaturedOnHome: data.isFeaturedOnHome,
    hasCaseStudy: data.hasCaseStudy,
    sortOrder: data.sortOrder,
    caseStudyEyebrow: data.caseStudyEyebrow || null,
    caseStudyTitle: data.caseStudyTitle || null,
    caseStudySubtitle: data.caseStudySubtitle || null,
    clientName: data.clientName || null,
    role: data.role || null,
    timeline: data.timeline || null,
    architectureNodes: data.architectureNodes,
    devopsLayerStack: data.devopsLayerStack || null,
    appDecisions: data.appDecisions,
    infraDecisions: data.infraDecisions,
    metaTitle: data.metaTitle || null,
    metaDescription: data.metaDescription || null,
    linkedinPostDraft: data.linkedinPostDraft || null,
  };

  const saved = data.id
    ? await prisma.project.update({ where: { id: data.id }, data: payload })
    : await prisma.project.create({ data: payload });

  if (supersededCoverKey) {
    void deleteR2Object(supersededCoverKey);
  }

  await invalidatePortfolioCache({
    scopes: ["home", "adminKpis"],
    slugs: [saved.slug, ...(previousSlug ? [previousSlug] : [])],
  });

  return { id: saved.id, slug: saved.slug };
}

export async function deleteProjectAction(id: string) {
  await requireAdmin();
  const existing = await prisma.project.findUnique({
    where: { id },
    select: { slug: true, coverImageKey: true },
  });
  if (!existing) return { ok: true };

  await prisma.project.delete({ where: { id } });
  if (existing.coverImageKey) {
    void deleteR2Object(existing.coverImageKey);
  }

  await invalidatePortfolioCache({
    scopes: ["home", "adminKpis"],
    slugs: [existing.slug],
  });
  return { ok: true };
}

export async function markProjectSharedToLinkedInAction(
  id: string,
  draft: string
) {
  await requireAdmin();
  const saved = await prisma.project.update({
    where: { id },
    data: {
      linkedinPostDraft: draft,
      lastSharedToLinkedinAt: new Date(),
    },
    select: { slug: true, lastSharedToLinkedinAt: true },
  });
  await invalidatePortfolioCache({ slugs: [saved.slug] });
  return { ok: true, sharedAt: saved.lastSharedToLinkedinAt?.toISOString() };
}

// ---------------------------------------------------------------------------
// ABOUT & JOURNEY MILESTONES
// ---------------------------------------------------------------------------

export async function saveAboutContentAction(raw: unknown) {
  await requireAdmin();
  const data = aboutContentSchema.parse(raw);

  await prisma.siteSettings.update({
    where: { id: "default" },
    data: {
      aboutSectionTitle: data.aboutSectionTitle,
      aboutSectionSubtitle: data.aboutSectionSubtitle,
      aboutHeading: data.aboutHeading,
      aboutBioParagraphs: data.aboutBioParagraphs,
      aboutStats: data.aboutStats,
    },
  });

  await invalidatePortfolioCache({ scopes: ["home", "settings"] });
  return { ok: true };
}

export async function saveJourneyMilestoneAction(raw: unknown) {
  await requireAdmin();
  const data = journeyInputSchema.parse(raw);

  const payload = {
    yearLabel: data.yearLabel,
    title: data.title,
    description: data.description,
    accentTone: data.accentTone,
    isHighlighted: data.isHighlighted,
    sortOrder: data.sortOrder,
    isPublished: data.isPublished,
  };

  const saved = data.id
    ? await prisma.journeyMilestone.update({
        where: { id: data.id },
        data: payload,
      })
    : await prisma.journeyMilestone.create({ data: payload });

  await invalidatePortfolioCache({ scopes: ["home", "adminKpis"] });
  return { id: saved.id };
}

export async function deleteJourneyMilestoneAction(id: string) {
  await requireAdmin();
  await prisma.journeyMilestone.delete({ where: { id } });
  await invalidatePortfolioCache({ scopes: ["home", "adminKpis"] });
  return { ok: true };
}

// ---------------------------------------------------------------------------
// SKILLS & CATEGORIES
// ---------------------------------------------------------------------------

export async function saveSkillCategoryAction(raw: unknown) {
  await requireAdmin();
  const data = skillCategorySchema.parse(raw);
  const saved = data.id
    ? await prisma.skillCategory.update({
        where: { id: data.id },
        data: { name: data.name, slug: data.slug, sortOrder: data.sortOrder },
      })
    : await prisma.skillCategory.create({
        data: { name: data.name, slug: data.slug, sortOrder: data.sortOrder },
      });
  await invalidatePortfolioCache({ scopes: ["home", "adminKpis"] });
  return { id: saved.id };
}

export async function deleteSkillCategoryAction(id: string) {
  await requireAdmin();
  await prisma.skillCategory.delete({ where: { id } });
  await invalidatePortfolioCache({ scopes: ["home", "adminKpis"] });
  return { ok: true };
}

export async function saveSkillAction(raw: unknown) {
  await requireAdmin();
  const data = skillSchema.parse(raw);
  const saved = data.id
    ? await prisma.skill.update({
        where: { id: data.id },
        data: {
          categoryId: data.categoryId,
          name: data.name,
          accentTone: data.accentTone,
          sortOrder: data.sortOrder,
          isVisible: data.isVisible,
        },
      })
    : await prisma.skill.create({
        data: {
          categoryId: data.categoryId,
          name: data.name,
          accentTone: data.accentTone,
          sortOrder: data.sortOrder,
          isVisible: data.isVisible,
        },
      });
  await invalidatePortfolioCache({ scopes: ["home", "adminKpis"] });
  return { id: saved.id };
}

export async function deleteSkillAction(id: string) {
  await requireAdmin();
  await prisma.skill.delete({ where: { id } });
  await invalidatePortfolioCache({ scopes: ["home", "adminKpis"] });
  return { ok: true };
}

// ---------------------------------------------------------------------------
// CERTIFICATES
// ---------------------------------------------------------------------------

export async function saveCertificateAction(raw: unknown) {
  await requireAdmin();
  const data = certificateSchema.parse(raw);

  let supersededImageKey: string | null = null;
  if (data.id) {
    const existing = await prisma.certificate.findUnique({
      where: { id: data.id },
      select: { imageKey: true },
    });
    if (
      existing?.imageKey &&
      existing.imageKey !== (data.imageKey || null)
    ) {
      supersededImageKey = existing.imageKey;
    }
  }

  const payload = {
    title: data.title,
    badgeLabel: data.badgeLabel,
    badgeTone: data.badgeTone,
    yearLabel: data.yearLabel,
    issueYear: data.issueYear ?? null,
    issueMonth: data.issueMonth ?? null,
    issuer: data.issuer,
    credentialId: data.credentialId || null,
    credentialUrl: data.credentialUrl || null,
    imageUrl: data.imageUrl || null,
    imageKey: data.imageKey || null,
    sortOrder: data.sortOrder,
    isPublished: data.isPublished,
  };

  const saved = data.id
    ? await prisma.certificate.update({ where: { id: data.id }, data: payload })
    : await prisma.certificate.create({ data: payload });

  if (supersededImageKey) {
    void deleteR2Object(supersededImageKey);
  }

  await invalidatePortfolioCache({ scopes: ["home", "adminKpis"] });
  return { id: saved.id };
}

export async function deleteCertificateAction(id: string) {
  await requireAdmin();
  const existing = await prisma.certificate.findUnique({
    where: { id },
    select: { imageKey: true },
  });
  await prisma.certificate.delete({ where: { id } });
  if (existing?.imageKey) {
    void deleteR2Object(existing.imageKey);
  }
  await invalidatePortfolioCache({ scopes: ["home", "adminKpis"] });
  return { ok: true };
}

// ---------------------------------------------------------------------------
// PROFILE, CV PDF & GLOBAL SETTINGS
// ---------------------------------------------------------------------------

export async function saveProfileSettingsAction(raw: unknown) {
  await requireAdmin();
  const data = profileSettingsSchema.parse(raw);

  const existing = await prisma.siteSettings.findUnique({
    where: { id: "default" },
    select: { avatarKey: true, cvPdfKey: true },
  });

  await prisma.siteSettings.update({
    where: { id: "default" },
    data: {
      ownerName: data.ownerName,
      ownerInitials: data.ownerInitials,
      roleTitle: data.roleTitle,
      location: data.location,
      timezone: data.timezone,
      email: data.email,
      openToWork: data.openToWork,
      availabilityLabel: data.availabilityLabel,
      avatarUrl: data.avatarUrl || null,
      avatarKey: data.avatarKey || null,
      cvPdfUrl: data.cvPdfUrl || null,
      cvPdfKey: data.cvPdfKey || null,
      cvFileName: data.cvFileName || null,
      heroHeadline: data.heroHeadline,
      heroDescription: data.heroDescription,
      heroPrimaryCta: data.heroPrimaryCta,
      heroSecondaryCta: data.heroSecondaryCta,
      heroCodeFilename: data.heroCodeFilename,
      heroCodeSnippet: data.heroCodeSnippet,
      heroFloatingChips: data.heroFloatingChips,
    },
  });

  if (existing?.avatarKey && existing.avatarKey !== (data.avatarKey || null)) {
    void deleteR2Object(existing.avatarKey);
  }
  if (existing?.cvPdfKey && existing.cvPdfKey !== (data.cvPdfKey || null)) {
    void deleteR2Object(existing.cvPdfKey);
  }

  await invalidatePortfolioCache({ scopes: ["home", "settings"] });
  return { ok: true };
}

export async function saveSiteSettingsAction(raw: unknown) {
  await requireAdmin();
  const data = siteSettingsSchema.parse(raw);

  const existing = await prisma.siteSettings.findUnique({
    where: { id: "default" },
    select: { ogImageKey: true },
  });

  await prisma.siteSettings.update({
    where: { id: "default" },
    data: {
      brandName: data.brandName,
      openToWork: data.openToWork,
      contactTitle: data.contactTitle,
      contactSubtitle: data.contactSubtitle,
      githubUrl: data.githubUrl,
      linkedinUrl: data.linkedinUrl,
      footerCopyright: data.footerCopyright,
      metaTitle: data.metaTitle,
      metaTitleTemplate: data.metaTitleTemplate,
      metaDescription: data.metaDescription,
      metaKeywords: data.metaKeywords,
      ogImageUrl: data.ogImageUrl || null,
      ogImageKey: data.ogImageKey || null,
      canonicalBaseUrl: data.canonicalBaseUrl,
      twitterHandle: data.twitterHandle || null,
      deployWebhookUrl: data.deployWebhookUrl || null,
      deployRegion: data.deployRegion,
      lastDeploySha: data.lastDeploySha,
    },
  });

  if (existing?.ogImageKey && existing.ogImageKey !== (data.ogImageKey || null)) {
    void deleteR2Object(existing.ogImageKey);
  }

  await invalidatePortfolioCache({ scopes: ["home", "settings"] });
  return { ok: true };
}

export async function updateAdminPasswordAction(raw: {
  currentPassword: string;
  newPassword: string;
}) {
  const admin = await requireAdmin();
  const parsed = z
    .object({
      currentPassword: z.string().min(6),
      newPassword: z.string().min(10).max(100),
    })
    .parse(raw);

  const user = await prisma.adminUser.findUnique({ where: { id: admin.id } });
  if (!user) throw new Error("Admin account not found.");

  const valid = await bcrypt.compare(parsed.currentPassword, user.passwordHash);
  if (!valid) {
    throw new Error("Current password is incorrect.");
  }

  const nextHash = await bcrypt.hash(parsed.newPassword, 12);
  await prisma.adminUser.update({
    where: { id: user.id },
    data: { passwordHash: nextHash },
  });

  return { ok: true };
}

// ---------------------------------------------------------------------------
// INQUIRIES INBOX
// ---------------------------------------------------------------------------

export async function updateInquiryStatusAction(
  id: string,
  status: "UNREAD" | "READ" | "REPLIED" | "ARCHIVED",
  aiSuggestedReply?: string
) {
  await requireAdmin();
  await prisma.inquiry.update({
    where: { id },
    data: {
      status,
      ...(aiSuggestedReply !== undefined ? { aiSuggestedReply } : {}),
      ...(status === "REPLIED" ? { repliedAt: new Date() } : {}),
    },
  });
  await invalidatePortfolioCache({ scopes: ["adminKpis"] });
  return { ok: true };
}

export async function deleteInquiryAction(id: string) {
  await requireAdmin();
  await prisma.inquiry.delete({ where: { id } });
  await invalidatePortfolioCache({ scopes: ["adminKpis"] });
  return { ok: true };
}
