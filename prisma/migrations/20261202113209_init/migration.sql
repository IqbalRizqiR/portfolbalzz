-- CreateEnum
CREATE TYPE "AccentTone" AS ENUM ('SKY', 'MINT', 'CORAL');

-- CreateEnum
CREATE TYPE "ProjectCategory" AS ENUM ('PRODUCTION', 'RD', 'SAAS', 'OPEN_SOURCE');

-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "InquiryStatus" AS ENUM ('UNREAD', 'READ', 'REPLIED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "UploadPurpose" AS ENUM ('AVATAR', 'PROJECT_COVER', 'CV_PDF', 'OG_IMAGE');

-- CreateEnum
CREATE TYPE "AssetStatus" AS ENUM ('PENDING', 'VERIFIED', 'DELETED');

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'ADMIN',
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "brandName" TEXT NOT NULL DEFAULT 'balzz.dev',
    "ownerName" TEXT NOT NULL DEFAULT 'Iqbal Rizqi Ramadhan',
    "ownerInitials" TEXT NOT NULL DEFAULT 'IR',
    "roleTitle" TEXT NOT NULL DEFAULT 'Fullstack & DevOps',
    "location" TEXT NOT NULL DEFAULT 'Malang, ID',
    "timezone" TEXT NOT NULL DEFAULT 'WIB / UTC+7',
    "email" TEXT NOT NULL DEFAULT 'rama.ramajr125@gmail.com',
    "openToWork" BOOLEAN NOT NULL DEFAULT true,
    "availabilityLabel" TEXT NOT NULL DEFAULT 'Open for Work',
    "avatarUrl" TEXT,
    "avatarKey" TEXT,
    "cvPdfUrl" TEXT,
    "cvPdfKey" TEXT,
    "cvFileName" TEXT DEFAULT 'Iqbal-CV-2026.pdf',
    "heroHeadline" TEXT NOT NULL,
    "heroDescription" TEXT NOT NULL,
    "heroPrimaryCta" TEXT NOT NULL DEFAULT 'Explore Projects ->',
    "heroSecondaryCta" TEXT NOT NULL DEFAULT 'Let''s Talk',
    "heroCodeFilename" TEXT NOT NULL DEFAULT 'deploy.tf · production',
    "heroCodeSnippet" TEXT NOT NULL,
    "heroFloatingChips" JSONB NOT NULL DEFAULT '[]',
    "aboutSectionTitle" TEXT NOT NULL DEFAULT 'About Me & My Journey',
    "aboutSectionSubtitle" TEXT NOT NULL,
    "aboutHeading" TEXT NOT NULL,
    "aboutBioParagraphs" JSONB NOT NULL DEFAULT '[]',
    "aboutStats" JSONB NOT NULL DEFAULT '[]',
    "contactTitle" TEXT NOT NULL DEFAULT 'Let''s Build Something Together',
    "contactSubtitle" TEXT NOT NULL,
    "githubUrl" TEXT NOT NULL DEFAULT 'https://github.com/balzz',
    "linkedinUrl" TEXT NOT NULL DEFAULT 'https://linkedin.com/in/iqbal-rizqi',
    "footerCopyright" TEXT NOT NULL,
    "metaTitle" TEXT NOT NULL,
    "metaTitleTemplate" TEXT NOT NULL DEFAULT '%s | balzz.dev',
    "metaDescription" TEXT NOT NULL,
    "metaKeywords" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "ogImageUrl" TEXT,
    "ogImageKey" TEXT,
    "canonicalBaseUrl" TEXT NOT NULL DEFAULT 'https://balzz.dev',
    "twitterHandle" TEXT,
    "deployWebhookUrl" TEXT,
    "deployRegion" TEXT NOT NULL DEFAULT 'ap-southeast-1 (AWS)',
    "lastDeploySha" TEXT NOT NULL DEFAULT 'main@4f9a2c',
    "lastDeployedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "statusBadge" TEXT NOT NULL,
    "statusTone" "AccentTone" NOT NULL DEFAULT 'SKY',
    "category" "ProjectCategory" NOT NULL DEFAULT 'PRODUCTION',
    "shortSummary" TEXT NOT NULL,
    "techStack" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "telemetryTag" TEXT,
    "telemetrySnippet" TEXT,
    "coverImageUrl" TEXT,
    "coverImageKey" TEXT,
    "liveUrl" TEXT,
    "repoUrl" TEXT,
    "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED',
    "isFeaturedOnHome" BOOLEAN NOT NULL DEFAULT true,
    "hasCaseStudy" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "caseStudyEyebrow" TEXT DEFAULT 'FLAGSHIP CASE STUDY',
    "caseStudyTitle" TEXT,
    "caseStudySubtitle" TEXT,
    "clientName" TEXT,
    "role" TEXT,
    "timeline" TEXT,
    "architectureNodes" JSONB NOT NULL DEFAULT '[]',
    "devopsLayerStack" TEXT,
    "appDecisions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "infraDecisions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "linkedinPostDraft" TEXT,
    "lastSharedToLinkedinAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JourneyMilestone" (
    "id" TEXT NOT NULL,
    "yearLabel" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "accentTone" "AccentTone" NOT NULL DEFAULT 'SKY',
    "isHighlighted" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JourneyMilestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SkillCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SkillCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Skill" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "accentTone" "AccentTone" NOT NULL DEFAULT 'SKY',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Certificate" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "badgeLabel" TEXT NOT NULL,
    "badgeTone" "AccentTone" NOT NULL DEFAULT 'SKY',
    "yearLabel" TEXT NOT NULL,
    "issueYear" INTEGER,
    "issueMonth" INTEGER,
    "issuer" TEXT NOT NULL,
    "credentialId" TEXT,
    "credentialUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Certificate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inquiry" (
    "id" TEXT NOT NULL,
    "senderName" TEXT NOT NULL,
    "senderEmail" TEXT NOT NULL,
    "subject" TEXT NOT NULL DEFAULT 'Portfolio Inquiry',
    "message" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'contact-modal',
    "status" "InquiryStatus" NOT NULL DEFAULT 'UNREAD',
    "aiSuggestedReply" TEXT,
    "repliedAt" TIMESTAMP(3),
    "ipHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Inquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MediaAsset" (
    "id" TEXT NOT NULL,
    "objectKey" TEXT NOT NULL,
    "publicUrl" TEXT NOT NULL,
    "purpose" "UploadPurpose" NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "originalFilename" TEXT NOT NULL,
    "status" "AssetStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiGenerationLog" (
    "id" TEXT NOT NULL,
    "feature" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "promptTokens" INTEGER NOT NULL DEFAULT 0,
    "outputTokens" INTEGER NOT NULL DEFAULT 0,
    "latencyMs" INTEGER NOT NULL DEFAULT 0,
    "entityType" TEXT,
    "entityId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiGenerationLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");

-- CreateIndex
CREATE INDEX "Project_status_isFeaturedOnHome_sortOrder_idx" ON "Project"("status", "isFeaturedOnHome", "sortOrder");

-- CreateIndex
CREATE INDEX "Project_category_idx" ON "Project"("category");

-- CreateIndex
CREATE INDEX "JourneyMilestone_isPublished_sortOrder_idx" ON "JourneyMilestone"("isPublished", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "SkillCategory_slug_key" ON "SkillCategory"("slug");

-- CreateIndex
CREATE INDEX "SkillCategory_sortOrder_idx" ON "SkillCategory"("sortOrder");

-- CreateIndex
CREATE INDEX "Skill_categoryId_isVisible_sortOrder_idx" ON "Skill"("categoryId", "isVisible", "sortOrder");

-- CreateIndex
CREATE INDEX "Certificate_isPublished_sortOrder_idx" ON "Certificate"("isPublished", "sortOrder");

-- CreateIndex
CREATE INDEX "Inquiry_status_createdAt_idx" ON "Inquiry"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "MediaAsset_objectKey_key" ON "MediaAsset"("objectKey");

-- CreateIndex
CREATE INDEX "MediaAsset_status_purpose_idx" ON "MediaAsset"("status", "purpose");

-- CreateIndex
CREATE INDEX "AiGenerationLog_feature_createdAt_idx" ON "AiGenerationLog"("feature", "createdAt");

-- AddForeignKey
ALTER TABLE "Skill" ADD CONSTRAINT "Skill_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "SkillCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
