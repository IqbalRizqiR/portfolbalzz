import { z } from "zod";

export const toneSchema = z.enum(["SKY", "MINT", "CORAL"]);

export const architectureNodeSchema = z.object({
  step: z.string().trim().min(1).max(40),
  title: z.string().trim().min(1).max(80),
  subtitle: z.string().trim().max(100).default(""),
  highlighted: z.boolean().optional().default(false),
  tone: toneSchema.optional().default("SKY"),
});

export const projectInputSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  title: z.string().trim().min(2).max(120),
  statusBadge: z.string().trim().min(1).max(60),
  statusTone: toneSchema,
  category: z.enum(["PRODUCTION", "RD", "SAAS", "OPEN_SOURCE"]),
  shortSummary: z.string().trim().min(10).max(400),
  techStack: z.array(z.string().trim().min(1).max(40)).max(15),
  telemetryTag: z.string().trim().max(80).nullable().optional(),
  telemetrySnippet: z.string().trim().max(300).nullable().optional(),
  coverImageUrl: z.string().url().nullable().optional().or(z.literal("")),
  coverImageKey: z.string().max(255).nullable().optional(),
  liveUrl: z.string().url().nullable().optional().or(z.literal("")),
  repoUrl: z.string().url().nullable().optional().or(z.literal("")),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  isFeaturedOnHome: z.boolean(),
  hasCaseStudy: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
  caseStudyEyebrow: z.string().trim().max(80).nullable().optional(),
  caseStudyTitle: z.string().trim().max(160).nullable().optional(),
  caseStudySubtitle: z.string().trim().max(400).nullable().optional(),
  clientName: z.string().trim().max(120).nullable().optional(),
  role: z.string().trim().max(120).nullable().optional(),
  timeline: z.string().trim().max(80).nullable().optional(),
  architectureNodes: z.array(architectureNodeSchema).max(8).default([]),
  devopsLayerStack: z.string().trim().max(250).nullable().optional(),
  appDecisions: z.array(z.string().trim().min(1).max(300)).max(10).default([]),
  infraDecisions: z.array(z.string().trim().min(1).max(300)).max(10).default([]),
  metaTitle: z.string().trim().max(90).nullable().optional(),
  metaDescription: z.string().trim().max(200).nullable().optional(),
  linkedinPostDraft: z.string().trim().max(3200).nullable().optional(),
});

export const journeyInputSchema = z.object({
  id: z.string().optional(),
  yearLabel: z.string().trim().min(2).max(40),
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().min(5).max(500),
  accentTone: toneSchema,
  isHighlighted: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
  isPublished: z.boolean(),
});

export const aboutContentSchema = z.object({
  aboutSectionTitle: z.string().trim().min(2).max(100),
  aboutSectionSubtitle: z.string().trim().min(2).max(240),
  aboutHeading: z.string().trim().min(2).max(180),
  aboutBioParagraphs: z.array(z.string().trim().min(5).max(1000)).min(1).max(6),
  aboutStats: z
    .array(
      z.object({
        value: z.string().trim().min(1).max(20),
        label: z.string().trim().min(1).max(60),
        tone: toneSchema,
      })
    )
    .max(4),
});

export const skillCategorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(60),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/),
  sortOrder: z.number().int().min(0).max(999),
});

export const skillSchema = z.object({
  id: z.string().optional(),
  categoryId: z.string().min(1),
  name: z.string().trim().min(1).max(60),
  accentTone: toneSchema,
  sortOrder: z.number().int().min(0).max(999),
  isVisible: z.boolean(),
});

export const certificateSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2).max(140),
  badgeLabel: z.string().trim().min(2).max(50),
  badgeTone: toneSchema,
  yearLabel: z.string().trim().min(2).max(20),
  issueYear: z.number().int().min(2000).max(2100).nullable().optional(),
  issueMonth: z.number().int().min(1).max(12).nullable().optional(),
  issuer: z.string().trim().min(2).max(140),
  credentialId: z.string().trim().max(100).nullable().optional(),
  credentialUrl: z.string().url().nullable().optional().or(z.literal("")),
  imageUrl: z.string().url().nullable().optional().or(z.literal("")),
  imageKey: z.string().max(255).nullable().optional(),
  sortOrder: z.number().int().min(0).max(999),
  isPublished: z.boolean(),
});

export const profileSettingsSchema = z.object({
  ownerName: z.string().trim().min(2).max(100),
  ownerInitials: z.string().trim().min(1).max(4),
  roleTitle: z.string().trim().min(2).max(100),
  location: z.string().trim().min(2).max(100),
  timezone: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(150),
  openToWork: z.boolean(),
  availabilityLabel: z.string().trim().min(2).max(60),
  avatarUrl: z.string().url().nullable().optional().or(z.literal("")),
  avatarKey: z.string().max(255).nullable().optional(),
  cvPdfUrl: z.string().url().nullable().optional().or(z.literal("")),
  cvPdfKey: z.string().max(255).nullable().optional(),
  cvFileName: z.string().trim().max(120).nullable().optional(),
  heroHeadline: z.string().trim().min(5).max(180),
  heroDescription: z.string().trim().min(10).max(500),
  heroPrimaryCta: z.string().trim().min(2).max(50),
  heroSecondaryCta: z.string().trim().min(2).max(50),
  heroCodeFilename: z.string().trim().min(2).max(80),
  heroCodeSnippet: z.string().trim().min(2).max(500),
  heroFloatingChips: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(50),
        tone: toneSchema,
        position: z.enum(["top-right", "bottom-left"]),
      })
    )
    .max(2),
});

export const siteSettingsSchema = z.object({
  brandName: z.string().trim().min(2).max(60),
  openToWork: z.boolean(),
  contactTitle: z.string().trim().min(2).max(120),
  contactSubtitle: z.string().trim().min(2).max(240),
  githubUrl: z.string().url().or(z.literal("")),
  linkedinUrl: z.string().url().or(z.literal("")),
  footerCopyright: z.string().trim().min(2).max(200),
  metaTitle: z.string().trim().min(5).max(100),
  metaTitleTemplate: z.string().trim().min(2).max(60),
  metaDescription: z.string().trim().min(10).max(220),
  metaKeywords: z.array(z.string().trim().min(1).max(40)).max(20),
  ogImageUrl: z.string().url().nullable().optional().or(z.literal("")),
  ogImageKey: z.string().max(255).nullable().optional(),
  canonicalBaseUrl: z.string().url(),
  twitterHandle: z.string().trim().max(40).nullable().optional(),
  deployWebhookUrl: z.string().url().nullable().optional().or(z.literal("")),
  deployRegion: z.string().trim().max(60),
  lastDeploySha: z.string().trim().max(60),
});
