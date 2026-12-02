import "dotenv/config";
import bcrypt from "bcryptjs";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  DEFAULT_CERTIFICATES,
  DEFAULT_MILESTONES,
  DEFAULT_PROJECTS,
  DEFAULT_SETTINGS,
  DEFAULT_SKILL_CATEGORIES,
} from "../src/lib/default-data";

async function main() {
  const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Missing DIRECT_URL or DATABASE_URL in environment.");
  }

  const pool = new Pool({ connectionString, max: 3 });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

  try {
    const adminEmail =
      process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "rama.ramajr125@gmail.com";
    const initialPassword =
      process.env.ADMIN_INITIAL_PASSWORD?.trim() || "BalzzAdmin#2026!";

    const passwordHash = await bcrypt.hash(initialPassword, 12);

    await prisma.adminUser.upsert({
      where: { email: adminEmail },
      update: {
        name: DEFAULT_SETTINGS.ownerName,
      },
      create: {
        email: adminEmail,
        name: DEFAULT_SETTINGS.ownerName,
        passwordHash,
        role: "ADMIN",
      },
    });

    await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {},
      create: {
        id: "default",
        brandName: DEFAULT_SETTINGS.brandName,
        ownerName: DEFAULT_SETTINGS.ownerName,
        ownerInitials: DEFAULT_SETTINGS.ownerInitials,
        roleTitle: DEFAULT_SETTINGS.roleTitle,
        location: DEFAULT_SETTINGS.location,
        timezone: DEFAULT_SETTINGS.timezone,
        email: DEFAULT_SETTINGS.email,
        openToWork: DEFAULT_SETTINGS.openToWork,
        availabilityLabel: DEFAULT_SETTINGS.availabilityLabel,
        cvFileName: DEFAULT_SETTINGS.cvFileName,
        heroHeadline: DEFAULT_SETTINGS.heroHeadline,
        heroDescription: DEFAULT_SETTINGS.heroDescription,
        heroPrimaryCta: DEFAULT_SETTINGS.heroPrimaryCta,
        heroSecondaryCta: DEFAULT_SETTINGS.heroSecondaryCta,
        heroCodeFilename: DEFAULT_SETTINGS.heroCodeFilename,
        heroCodeSnippet: DEFAULT_SETTINGS.heroCodeSnippet,
        heroFloatingChips: DEFAULT_SETTINGS.heroFloatingChips,
        aboutSectionTitle: DEFAULT_SETTINGS.aboutSectionTitle,
        aboutSectionSubtitle: DEFAULT_SETTINGS.aboutSectionSubtitle,
        aboutHeading: DEFAULT_SETTINGS.aboutHeading,
        aboutBioParagraphs: DEFAULT_SETTINGS.aboutBioParagraphs,
        aboutStats: DEFAULT_SETTINGS.aboutStats,
        contactTitle: DEFAULT_SETTINGS.contactTitle,
        contactSubtitle: DEFAULT_SETTINGS.contactSubtitle,
        githubUrl: DEFAULT_SETTINGS.githubUrl,
        linkedinUrl: DEFAULT_SETTINGS.linkedinUrl,
        footerCopyright: DEFAULT_SETTINGS.footerCopyright,
        metaTitle: DEFAULT_SETTINGS.metaTitle,
        metaTitleTemplate: DEFAULT_SETTINGS.metaTitleTemplate,
        metaDescription: DEFAULT_SETTINGS.metaDescription,
        metaKeywords: DEFAULT_SETTINGS.metaKeywords,
        canonicalBaseUrl: DEFAULT_SETTINGS.canonicalBaseUrl,
        twitterHandle: DEFAULT_SETTINGS.twitterHandle,
        deployRegion: DEFAULT_SETTINGS.deployRegion,
        lastDeploySha: DEFAULT_SETTINGS.lastDeploySha,
      },
    });

    for (const p of DEFAULT_PROJECTS) {
      await prisma.project.upsert({
        where: { slug: p.slug },
        update: {},
        create: {
          slug: p.slug,
          title: p.title,
          statusBadge: p.statusBadge,
          statusTone: p.statusTone,
          category: p.category,
          shortSummary: p.shortSummary,
          techStack: p.techStack,
          telemetryTag: p.telemetryTag,
          telemetrySnippet: p.telemetrySnippet,
          liveUrl: p.liveUrl,
          repoUrl: p.repoUrl,
          status: p.status,
          isFeaturedOnHome: p.isFeaturedOnHome,
          hasCaseStudy: p.hasCaseStudy,
          sortOrder: p.sortOrder,
          caseStudyEyebrow: p.caseStudyEyebrow,
          caseStudyTitle: p.caseStudyTitle,
          caseStudySubtitle: p.caseStudySubtitle,
          clientName: p.clientName,
          role: p.role,
          timeline: p.timeline,
          architectureNodes: p.architectureNodes,
          devopsLayerStack: p.devopsLayerStack,
          appDecisions: p.appDecisions,
          infraDecisions: p.infraDecisions,
          metaTitle: p.metaTitle,
          metaDescription: p.metaDescription,
        },
      });
    }

    const existingMilestones = await prisma.journeyMilestone.count();
    if (existingMilestones === 0) {
      await prisma.journeyMilestone.createMany({
        data: DEFAULT_MILESTONES.map((m) => ({
          yearLabel: m.yearLabel,
          title: m.title,
          description: m.description,
          accentTone: m.accentTone,
          isHighlighted: m.isHighlighted,
          sortOrder: m.sortOrder,
          isPublished: m.isPublished,
        })),
      });
    }

    for (const cat of DEFAULT_SKILL_CATEGORIES) {
      const savedCat = await prisma.skillCategory.upsert({
        where: { slug: cat.slug },
        update: {},
        create: {
          name: cat.name,
          slug: cat.slug,
          sortOrder: cat.sortOrder,
        },
      });

      const skillCount = await prisma.skill.count({
        where: { categoryId: savedCat.id },
      });

      if (skillCount === 0) {
        await prisma.skill.createMany({
          data: cat.skills.map((s) => ({
            categoryId: savedCat.id,
            name: s.name,
            accentTone: s.accentTone,
            sortOrder: s.sortOrder,
            isVisible: s.isVisible,
          })),
        });
      }
    }

    const existingCerts = await prisma.certificate.count();
    if (existingCerts === 0) {
      await prisma.certificate.createMany({
        data: DEFAULT_CERTIFICATES.map((c) => ({
          title: c.title,
          badgeLabel: c.badgeLabel,
          badgeTone: c.badgeTone,
          yearLabel: c.yearLabel,
          issueYear: c.issueYear,
          issueMonth: c.issueMonth,
          issuer: c.issuer,
          credentialId: c.credentialId,
          credentialUrl: c.credentialUrl,
          imageUrl: c.imageUrl,
          imageKey: c.imageKey,
          sortOrder: c.sortOrder,
          isPublished: c.isPublished,
        })),
      });
    }

    const existingInquiries = await prisma.inquiry.count();
    if (existingInquiries === 0) {
      await prisma.inquiry.createMany({
        data: [
          {
            senderName: "Budi Santoso",
            senderEmail: "budi.santoso@example.id",
            subject: "Software Engineering Internship Inquiry",
            message:
              "Software Engineering Internship inquiry — Backend & DevOps track. Loved your ViviaShop Octane + Terraform architecture.",
            source: "contact-modal",
            status: "UNREAD",
          },
          {
            senderName: "Dina Kusuma",
            senderEmail: "dina.kusuma@example.id",
            subject: "Laravel Octane + Docker Retail POS Migration",
            message:
              "Looking to consult on Laravel Octane + Docker migration for retail POS across 4 branches in East Java.",
            source: "contact-modal",
            status: "UNREAD",
          },
        ],
      });
    }

    console.log("Seed completed successfully for admin:", adminEmail);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
