import { prisma } from "./prisma";
import { isDatabaseConfigured } from "./env";
import { getCacheHealth } from "./cache";
import {
  DEFAULT_CERTIFICATES,
  DEFAULT_MILESTONES,
  DEFAULT_PROJECTS,
  DEFAULT_SETTINGS,
  DEFAULT_SKILL_CATEGORIES,
  type CertificateDTO,
  type InquiryDTO,
  type JourneyMilestoneDTO,
  type ProjectDTO,
  type SiteSettingsDTO,
  type SkillCategoryDTO,
} from "./default-data";
import {
  mapCertificate,
  mapMilestone,
  mapProject,
  mapSiteSettings,
  mapSkillCategory,
} from "./portfolio-data";

export type AdminDashboardData = {
  dbConfigured: boolean;
  dbConnected: boolean;
  settings: SiteSettingsDTO;
  projects: ProjectDTO[];
  milestones: JourneyMilestoneDTO[];
  skillCategories: SkillCategoryDTO[];
  certificates: CertificateDTO[];
  inquiries: InquiryDTO[];
  counts: {
    projects: number;
    publishedProjects: number;
    flagshipProjects: number;
    skills: number;
    skillCategories: number;
    milestones: number;
    certificates: number;
    unreadInquiries: number;
  };
  cacheHealth: Awaited<ReturnType<typeof getCacheHealth>>;
};

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const dbConfigured = isDatabaseConfigured();
  const cacheHealth = await getCacheHealth();

  if (!dbConfigured) {
    const totalSkills = DEFAULT_SKILL_CATEGORIES.reduce(
      (sum, c) => sum + c.skills.length,
      0
    );
    return {
      dbConfigured: false,
      dbConnected: false,
      settings: DEFAULT_SETTINGS,
      projects: DEFAULT_PROJECTS,
      milestones: DEFAULT_MILESTONES,
      skillCategories: DEFAULT_SKILL_CATEGORIES,
      certificates: DEFAULT_CERTIFICATES,
      inquiries: [
        {
          id: "sample-1",
          senderName: "Budi Santoso",
          senderEmail: "budi.santoso@example.id",
          subject: "Software Engineering Internship Inquiry",
          message:
            "Software Engineering Internship inquiry — Backend & DevOps track.",
          source: "contact-modal",
          status: "UNREAD",
          aiSuggestedReply: null,
          repliedAt: null,
          createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        },
        {
          id: "sample-2",
          senderName: "Dina Kusuma",
          senderEmail: "dina.kusuma@example.id",
          subject: "Laravel Octane + Docker Consultation",
          message:
            "Looking to consult on Laravel Octane + Docker migration for retail POS.",
          source: "contact-modal",
          status: "READ",
          aiSuggestedReply: null,
          repliedAt: null,
          createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        },
      ],
      counts: {
        projects: DEFAULT_PROJECTS.length,
        publishedProjects: DEFAULT_PROJECTS.length,
        flagshipProjects: DEFAULT_PROJECTS.filter((p) => p.hasCaseStudy).length,
        skills: totalSkills,
        skillCategories: DEFAULT_SKILL_CATEGORIES.length,
        milestones: DEFAULT_MILESTONES.length,
        certificates: DEFAULT_CERTIFICATES.length,
        unreadInquiries: 2,
      },
      cacheHealth,
    };
  }

  try {
    const [settingsRow, projects, milestones, skillCategories, certificates, inquiries] =
      await Promise.all([
        prisma.siteSettings.findUnique({ where: { id: "default" } }),
        prisma.project.findMany({
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        }),
        prisma.journeyMilestone.findMany({
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        }),
        prisma.skillCategory.findMany({
          orderBy: { sortOrder: "asc" },
          include: { skills: { orderBy: { sortOrder: "asc" } } },
        }),
        prisma.certificate.findMany({
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        }),
        prisma.inquiry.findMany({
          orderBy: { createdAt: "desc" },
          take: 50,
        }),
      ]);

    const mappedProjects = projects.map(mapProject);
    const mappedSkills = skillCategories.map(mapSkillCategory);
    const totalSkills = mappedSkills.reduce((acc, c) => acc + c.skills.length, 0);

    return {
      dbConfigured: true,
      dbConnected: true,
      settings: settingsRow ? mapSiteSettings(settingsRow) : DEFAULT_SETTINGS,
      projects: mappedProjects,
      milestones: milestones.map(mapMilestone),
      skillCategories: mappedSkills,
      certificates: certificates.map(mapCertificate),
      inquiries: inquiries.map((inq) => ({
        id: inq.id,
        senderName: inq.senderName,
        senderEmail: inq.senderEmail,
        subject: inq.subject,
        message: inq.message,
        source: inq.source,
        status: inq.status,
        aiSuggestedReply: inq.aiSuggestedReply,
        repliedAt: inq.repliedAt?.toISOString() ?? null,
        createdAt: inq.createdAt.toISOString(),
      })),
      counts: {
        projects: mappedProjects.length,
        publishedProjects: mappedProjects.filter((p) => p.status === "PUBLISHED")
          .length,
        flagshipProjects: mappedProjects.filter((p) => p.hasCaseStudy).length,
        skills: totalSkills,
        skillCategories: mappedSkills.length,
        milestones: milestones.length,
        certificates: certificates.length,
        unreadInquiries: inquiries.filter((i) => i.status === "UNREAD").length,
      },
      cacheHealth,
    };
  } catch (err) {
    console.warn("[admin-data] DB query fallback:", err);
    return {
      dbConfigured: true,
      dbConnected: false,
      settings: DEFAULT_SETTINGS,
      projects: DEFAULT_PROJECTS,
      milestones: DEFAULT_MILESTONES,
      skillCategories: DEFAULT_SKILL_CATEGORIES,
      certificates: DEFAULT_CERTIFICATES,
      inquiries: [],
      counts: {
        projects: DEFAULT_PROJECTS.length,
        publishedProjects: DEFAULT_PROJECTS.length,
        flagshipProjects: 1,
        skills: 15,
        skillCategories: 4,
        milestones: 4,
        certificates: 3,
        unreadInquiries: 0,
      },
      cacheHealth,
    };
  }
}
