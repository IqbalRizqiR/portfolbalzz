import type { Tone } from "@/components/ui/accent-pill";

export type FloatingChip = {
  label: string;
  tone: Tone;
  position: "top-right" | "bottom-left";
};

export type AboutStat = {
  value: string;
  label: string;
  tone: Tone;
};

export type ArchitectureNode = {
  step: string;
  title: string;
  subtitle: string;
  highlighted?: boolean;
  tone?: Tone;
};

export type SiteSettingsDTO = {
  id: string;
  brandName: string;
  ownerName: string;
  ownerInitials: string;
  roleTitle: string;
  location: string;
  timezone: string;
  email: string;
  openToWork: boolean;
  availabilityLabel: string;
  avatarUrl: string | null;
  avatarKey: string | null;
  cvPdfUrl: string | null;
  cvPdfKey: string | null;
  cvFileName: string | null;
  heroHeadline: string;
  heroDescription: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroCodeFilename: string;
  heroCodeSnippet: string;
  heroFloatingChips: FloatingChip[];
  aboutSectionTitle: string;
  aboutSectionSubtitle: string;
  aboutHeading: string;
  aboutBioParagraphs: string[];
  aboutStats: AboutStat[];
  contactTitle: string;
  contactSubtitle: string;
  githubUrl: string;
  linkedinUrl: string;
  footerCopyright: string;
  metaTitle: string;
  metaTitleTemplate: string;
  metaDescription: string;
  metaKeywords: string[];
  ogImageUrl: string | null;
  ogImageKey: string | null;
  canonicalBaseUrl: string;
  twitterHandle: string | null;
  deployWebhookUrl: string | null;
  deployRegion: string;
  lastDeploySha: string;
  lastDeployedAt: string;
};

export type ProjectDTO = {
  id: string;
  slug: string;
  title: string;
  statusBadge: string;
  statusTone: Tone;
  category: "PRODUCTION" | "RD" | "SAAS" | "OPEN_SOURCE";
  shortSummary: string;
  techStack: string[];
  telemetryTag: string | null;
  telemetrySnippet: string | null;
  coverImageUrl: string | null;
  coverImageKey: string | null;
  liveUrl: string | null;
  repoUrl: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isFeaturedOnHome: boolean;
  hasCaseStudy: boolean;
  sortOrder: number;
  caseStudyEyebrow: string | null;
  caseStudyTitle: string | null;
  caseStudySubtitle: string | null;
  clientName: string | null;
  role: string | null;
  timeline: string | null;
  architectureNodes: ArchitectureNode[];
  devopsLayerStack: string | null;
  appDecisions: string[];
  infraDecisions: string[];
  metaTitle: string | null;
  metaDescription: string | null;
  linkedinPostDraft: string | null;
  lastSharedToLinkedinAt: string | null;
};

export type JourneyMilestoneDTO = {
  id: string;
  yearLabel: string;
  title: string;
  description: string;
  accentTone: Tone;
  isHighlighted: boolean;
  sortOrder: number;
  isPublished: boolean;
};

export type SkillDTO = {
  id: string;
  categoryId: string;
  name: string;
  accentTone: Tone;
  sortOrder: number;
  isVisible: boolean;
};

export type SkillCategoryDTO = {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  skills: SkillDTO[];
};

export type CertificateDTO = {
  id: string;
  title: string;
  badgeLabel: string;
  badgeTone: Tone;
  yearLabel: string;
  issueYear: number | null;
  issueMonth: number | null;
  issuer: string;
  credentialId: string | null;
  credentialUrl: string | null;
  imageUrl: string | null;
  imageKey: string | null;
  sortOrder: number;
  isPublished: boolean;
};

export type InquiryDTO = {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  source: string;
  status: "UNREAD" | "READ" | "REPLIED" | "ARCHIVED";
  aiSuggestedReply: string | null;
  repliedAt: string | null;
  createdAt: string;
};

export type HomePortfolioPayload = {
  settings: SiteSettingsDTO;
  projects: ProjectDTO[];
  milestones: JourneyMilestoneDTO[];
  skillCategories: SkillCategoryDTO[];
  certificates: CertificateDTO[];
};

export const DEFAULT_SETTINGS: SiteSettingsDTO = {
  id: "default",
  brandName: "balzz.dev",
  ownerName: "Iqbal Rizqi Ramadhan",
  ownerInitials: "IR",
  roleTitle: "Fullstack & DevOps",
  location: "Malang, ID",
  timezone: "WIB / UTC+7",
  email: "rama.ramajr125@gmail.com",
  openToWork: true,
  availabilityLabel: "Open for Work",
  avatarUrl: null,
  avatarKey: null,
  cvPdfUrl: null,
  cvPdfKey: null,
  cvFileName: "Iqbal-CV-2026.pdf",
  heroHeadline: "Building fullstack products & cloud infra that actually scale.",
  heroDescription:
    "Fullstack & DevOps Engineer with 6+ years shipping real production systems across healthcare, retail POS, government, and IoT — from Laravel Octane & Next.js to AWS, Docker, and Terraform.",
  heroPrimaryCta: "Explore Projects ->",
  heroSecondaryCta: "Let's Talk",
  heroCodeFilename: "deploy.tf · production",
  heroCodeSnippet:
    'stack   = ["Octane", "Next.js"]\ninfra   = ["AWS", "Docker", "TF"]\nuptime  = "4+ yrs zero-incident"',
  heroFloatingChips: [
    { label: "LKS Cloud #2 · Provinsi '26", tone: "MINT", position: "top-right" },
    { label: "6+ Yrs Shipping Prod", tone: "SKY", position: "bottom-left" },
  ],
  aboutSectionTitle: "About Me & My Journey",
  aboutSectionSubtitle:
    "A humble path of learning by shipping real software, step by step.",
  aboutHeading:
    "Still learning every day — just lucky enough to learn in production.",
  aboutBioParagraphs: [
    "I started building small web apps out of curiosity and gradually earned the trust to maintain live systems for local clinics, pharmacies, printing businesses, and government offices in East Java.",
    "Today I'm studying Software Engineering (RPL) at SMK Telkom Malang, leading the MokletDev community at METIC, and exploring cleaner cloud infrastructure & IoT architectures alongside active client work.",
  ],
  aboutStats: [
    { value: "6+ Yrs", label: "Hands-on Coding", tone: "SKY" },
    { value: "10+", label: "Systems Shipped", tone: "MINT" },
    { value: "4+ Yrs", label: "Zero-Incident Prod", tone: "CORAL" },
  ],
  contactTitle: "Let's Build Something Together",
  contactSubtitle:
    "Open for engineering internships, fullstack products, and DevOps infrastructure work.",
  githubUrl: "https://github.com/iqbalrizqi",
  linkedinUrl: "https://www.linkedin.com/in/iqbal-rizqi-ramadhan",
  footerCopyright:
    "© 2026 Iqbal Rizqi Ramadhan · Malang & Mojokerto, East Java (WIB / UTC+7)",
  metaTitle: "Iqbal Rizqi Ramadhan — Fullstack & DevOps Engineer | balzz.dev",
  metaTitleTemplate: "%s | balzz.dev",
  metaDescription:
    "Fullstack & DevOps Engineer with 6+ years shipping real production systems across healthcare, retail POS, government, and IoT — Laravel Octane, Next.js, AWS, Docker & Terraform.",
  metaKeywords: [
    "Iqbal Rizqi Ramadhan",
    "balzz.dev",
    "Fullstack Engineer",
    "DevOps Engineer",
    "Next.js",
    "Laravel Octane",
    "AWS",
    "Terraform",
  ],
  ogImageUrl: null,
  ogImageKey: null,
  canonicalBaseUrl: "https://balzz.dev",
  twitterHandle: "@balzzdev",
  deployWebhookUrl: null,
  deployRegion: "ap-southeast-1 (AWS)",
  lastDeploySha: "main@4f9a2c",
  lastDeployedAt: new Date("2026-12-02T09:00:00.000Z").toISOString(),
};

export const DEFAULT_PROJECTS: ProjectDTO[] = [
  {
    id: "proj-viviashop",
    slug: "viviashop",
    title: "ViviaShop Hybrid POS",
    statusBadge: "Flagship · Refactoring",
    statusTone: "SKY",
    category: "PRODUCTION",
    shortSummary:
      "Hybrid eCommerce + offline POS for commercial printing with real-time order sync & smart print service.",
    techStack: ["Laravel Octane", "Next.js", "PostgreSQL", "Redis"],
    telemetryTag: "viviashop.prod · sync-engine",
    telemetrySnippet:
      "[octane] 8 workers · p95 18ms\n[pos] online <-> offline synced",
    coverImageUrl: null,
    coverImageKey: null,
    liveUrl: "https://viviashop.id",
    repoUrl: null,
    status: "PUBLISHED",
    isFeaturedOnHome: true,
    hasCaseStudy: true,
    sortOrder: 1,
    caseStudyEyebrow: "FLAGSHIP CASE STUDY",
    caseStudyTitle: "ViviaShop — Hybrid eCommerce & Offline POS",
    caseStudySubtitle:
      "Unifying online print ordering, walk-in offline POS, and smart print fulfillment for CV Sinar Agung Jaya on Laravel Octane, Next.js, PostgreSQL, and Redis.",
    clientName: "CV Sinar Agung Jaya",
    role: "Lead Fullstack Engineer",
    timeline: "2023 – Present",
    architectureNodes: [
      {
        step: "01 · CLIENTS",
        title: "Next.js + Offline POS",
        subtitle: "Storefront & Counters",
        tone: "SKY",
      },
      {
        step: "02 · EDGE / PROXY",
        title: "Nginx + FrankenPHP",
        subtitle: "TLS & Rate Limiting",
        tone: "MINT",
      },
      {
        step: "03 · CORE RUNTIME",
        title: "Laravel Octane + Reverb",
        subtitle: "Smart Print + Horizon",
        highlighted: true,
        tone: "SKY",
      },
      {
        step: "04 · DATA & QUEUE",
        title: "PostgreSQL + Redis",
        subtitle: "ACID Ledger + Broker",
        tone: "CORAL",
      },
    ],
    devopsLayerStack:
      "Docker · Supervisor · AWS · Terraform IaC · Automated Backups",
    appDecisions: [
      "Real-time bi-directional order sync between walk-in POS terminals and Next.js eCommerce storefront.",
      "Smart print pricing & fulfillment pipeline integrated directly into checkout.",
      "Full system refactor from monolith onto Laravel Octane + Next.js App Router.",
    ],
    infraDecisions: [
      "Persistent Octane workers + Redis Horizon queues handling async print & invoice jobs.",
      "Dockerized stack behind Nginx reverse proxy with Supervisor process management.",
      "Indexed PostgreSQL ledger eliminating stock conflicts across channels.",
    ],
    metaTitle: "ViviaShop Hybrid POS Case Study",
    metaDescription:
      "Case study on architecting ViviaShop Hybrid eCommerce & Offline POS with Laravel Octane, Next.js, PostgreSQL, and Redis.",
    linkedinPostDraft: null,
    lastSharedToLinkedinAt: null,
  },
  {
    id: "proj-kliniknou",
    slug: "kliniknou-erp",
    title: "KlinikNou Clinic ERP",
    statusBadge: "Production · Hermina",
    statusTone: "MINT",
    category: "PRODUCTION",
    shortSummary:
      "Full-scale clinic administration covering patient queues, doctor scheduling, and electronic medical records.",
    techStack: ["Laravel Monolith", "MySQL", "Blade"],
    telemetryTag: "hermina.clinic · emr-erp",
    telemetrySnippet:
      "[queue] multi-dept RBAC active\n[emr] appointments & records live",
    coverImageUrl: null,
    coverImageKey: null,
    liveUrl: null,
    repoUrl: null,
    status: "PUBLISHED",
    isFeaturedOnHome: true,
    hasCaseStudy: false,
    sortOrder: 2,
    caseStudyEyebrow: "HEALTHCARE ERP",
    caseStudyTitle: "KlinikNou Clinic ERP",
    caseStudySubtitle:
      "Production clinic management platform running daily patient queues, scheduling, and electronic medical records.",
    clientName: "Hermina Clinic Partner",
    role: "Fullstack Engineer",
    timeline: "2022 – Present",
    architectureNodes: [],
    devopsLayerStack: null,
    appDecisions: [],
    infraDecisions: [],
    metaTitle: null,
    metaDescription: null,
    linkedinPostDraft: null,
    lastSharedToLinkedinAt: null,
  },
  {
    id: "proj-apotikbisma",
    slug: "apotikbisma-pos",
    title: "ApotikBisma POS & Infra",
    statusBadge: "4+ Yrs Production",
    statusTone: "CORAL",
    category: "PRODUCTION",
    shortSummary:
      "Pharmacy POS with P&L margin analytics plus self-managed Linux network & deployment infrastructure.",
    techStack: ["Laravel", "MySQL", "Linux Server"],
    telemetryTag: "apotikbisma · linux-server",
    telemetrySnippet:
      "uptime: 1,460+ days (0 incidents)\nmodule: POS · Inventory · P&L",
    coverImageUrl: null,
    coverImageKey: null,
    liveUrl: null,
    repoUrl: null,
    status: "PUBLISHED",
    isFeaturedOnHome: true,
    hasCaseStudy: false,
    sortOrder: 3,
    caseStudyEyebrow: "RETAIL PHARMACY",
    caseStudyTitle: "ApotikBisma POS & Infra",
    caseStudySubtitle: null,
    clientName: "Apotik Bisma",
    role: "Fullstack & SysAdmin",
    timeline: "2022 – Present",
    architectureNodes: [],
    devopsLayerStack: null,
    appDecisions: [],
    infraDecisions: [],
    metaTitle: null,
    metaDescription: null,
    linkedinPostDraft: null,
    lastSharedToLinkedinAt: null,
  },
  {
    id: "proj-iot-box-hp",
    slug: "iot-box-hp-locker",
    title: "IoT Box HP Locker",
    statusBadge: "R&D · IoT Hardware",
    statusTone: "SKY",
    category: "RD",
    shortSummary:
      "ESP32 automated classroom phone locker driven by Mosquitto MQTT with a NestJS & Next.js monitoring dashboard.",
    techStack: ["ESP32", "MQTT", "NestJS", "Next.js"],
    telemetryTag: null,
    telemetrySnippet: null,
    coverImageUrl: null,
    coverImageKey: null,
    liveUrl: null,
    repoUrl: null,
    status: "PUBLISHED",
    isFeaturedOnHome: true,
    hasCaseStudy: false,
    sortOrder: 4,
    caseStudyEyebrow: "IOT R&D",
    caseStudyTitle: "IoT Box HP Locker",
    caseStudySubtitle: null,
    clientName: "SMK Telkom Malang R&D",
    role: "IoT & Fullstack Lead",
    timeline: "2026",
    architectureNodes: [],
    devopsLayerStack: null,
    appDecisions: [],
    infraDecisions: [],
    metaTitle: null,
    metaDescription: null,
    linkedinPostDraft: null,
    lastSharedToLinkedinAt: null,
  },
  {
    id: "proj-mojogrow",
    slug: "mojogrow-ai-marketplace",
    title: "MojoGrow AI Marketplace",
    statusBadge: "Competition Winner '26",
    statusTone: "CORAL",
    category: "SAAS",
    shortSummary:
      "Local marketplace + hybrid POS integrated with an AI business mentor; advancing to the provincial competition.",
    techStack: ["Next.js", "Prisma", "PostgreSQL", "AI"],
    telemetryTag: null,
    telemetrySnippet: null,
    coverImageUrl: null,
    coverImageKey: null,
    liveUrl: null,
    repoUrl: null,
    status: "PUBLISHED",
    isFeaturedOnHome: true,
    hasCaseStudy: false,
    sortOrder: 5,
    caseStudyEyebrow: "AWARD-WINNING SAAS",
    caseStudyTitle: "MojoGrow AI Marketplace",
    caseStudySubtitle: null,
    clientName: "Diskopukmperindag Kota Mojokerto",
    role: "Lead Architect",
    timeline: "2026",
    architectureNodes: [],
    devopsLayerStack: null,
    appDecisions: [],
    infraDecisions: [],
    metaTitle: null,
    metaDescription: null,
    linkedinPostDraft: null,
    lastSharedToLinkedinAt: null,
  },
  {
    id: "proj-bps-shortener",
    slug: "bps-link-shortener-saas",
    title: "BPS Link Shortener SaaS",
    statusBadge: "Production · SaaS",
    statusTone: "MINT",
    category: "SAAS",
    shortSummary:
      "Originally built as an internal URL utility for BPS Kota Mojokerto and evolved into a standalone SaaS platform.",
    techStack: ["Laravel", "Next.js", "PostgreSQL"],
    telemetryTag: null,
    telemetrySnippet: null,
    coverImageUrl: null,
    coverImageKey: null,
    liveUrl: null,
    repoUrl: null,
    status: "PUBLISHED",
    isFeaturedOnHome: true,
    hasCaseStudy: false,
    sortOrder: 6,
    caseStudyEyebrow: "GOVTECH TO SAAS",
    caseStudyTitle: "BPS Link Shortener SaaS",
    caseStudySubtitle: null,
    clientName: "BPS Kota Mojokerto",
    role: "Fullstack Engineer",
    timeline: "2023 – Present",
    architectureNodes: [],
    devopsLayerStack: null,
    appDecisions: [],
    infraDecisions: [],
    metaTitle: null,
    metaDescription: null,
    linkedinPostDraft: null,
    lastSharedToLinkedinAt: null,
  },
];

export const DEFAULT_MILESTONES: JourneyMilestoneDTO[] = [
  {
    id: "ms-2022",
    yearLabel: "2022",
    title: "First Mission-Critical Production Systems",
    description:
      "Delivered KlinikNou ERP for Hermina Hospital and ApotikBisma POS + Linux server infrastructure (now 4+ years continuous uptime).",
    accentTone: "CORAL",
    isHighlighted: false,
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: "ms-2023",
    yearLabel: "2023 – Present",
    title: "ViviaShop Hybrid eCommerce + BPS Mojokerto",
    description:
      "Architected hybrid online/offline POS with smart print sync for CV Sinar Agung Jaya, refactored Stimo Flutter app, and built a SaaS Link Shortener.",
    accentTone: "CORAL",
    isHighlighted: true,
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: "ms-2024",
    yearLabel: "2024 – Present",
    title: "SMK Telkom Malang & MokletDev Leadership",
    description:
      "Joined Software Engineering (RPL) and became General Manager of MokletDev (METIC), organizing workshops, internal builds, and Cloud Computing tracks.",
    accentTone: "SKY",
    isHighlighted: false,
    sortOrder: 3,
    isPublished: true,
  },
  {
    id: "ms-2026",
    yearLabel: "2026",
    title: "Cloud Recognition, IoT R&D & Provincial Finals",
    description:
      "Runner-Up LKS Cloud Computing Provinsi, Winner MojoGrow AI + Hybrid POS, and leading ESP32 + MQTT IoT Box HP R&D.",
    accentTone: "MINT",
    isHighlighted: false,
    sortOrder: 4,
    isPublished: true,
  },
];

export const DEFAULT_SKILL_CATEGORIES: SkillCategoryDTO[] = [
  {
    id: "cat-backend",
    name: "Backend",
    slug: "backend",
    sortOrder: 1,
    skills: [
      {
        id: "sk-octane",
        categoryId: "cat-backend",
        name: "Laravel Octane",
        accentTone: "CORAL",
        sortOrder: 1,
        isVisible: true,
      },
      {
        id: "sk-nestjs",
        categoryId: "cat-backend",
        name: "NestJS",
        accentTone: "CORAL",
        sortOrder: 2,
        isVisible: true,
      },
      {
        id: "sk-prisma",
        categoryId: "cat-backend",
        name: "Prisma & Eloquent ORM",
        accentTone: "SKY",
        sortOrder: 3,
        isVisible: true,
      },
    ],
  },
  {
    id: "cat-frontend",
    name: "Frontend & Mobile",
    slug: "frontend-mobile",
    sortOrder: 2,
    skills: [
      {
        id: "sk-nextjs",
        categoryId: "cat-frontend",
        name: "Next.js & React",
        accentTone: "SKY",
        sortOrder: 1,
        isVisible: true,
      },
      {
        id: "sk-ts",
        categoryId: "cat-frontend",
        name: "TypeScript",
        accentTone: "SKY",
        sortOrder: 2,
        isVisible: true,
      },
      {
        id: "sk-flutter",
        categoryId: "cat-frontend",
        name: "Flutter",
        accentTone: "SKY",
        sortOrder: 3,
        isVisible: true,
      },
      {
        id: "sk-tailwind",
        categoryId: "cat-frontend",
        name: "Tailwind & shadcn/ui",
        accentTone: "SKY",
        sortOrder: 4,
        isVisible: true,
      },
    ],
  },
  {
    id: "cat-devops",
    name: "DevOps & Cloud",
    slug: "devops-cloud",
    sortOrder: 3,
    skills: [
      {
        id: "sk-aws",
        categoryId: "cat-devops",
        name: "AWS Cloud",
        accentTone: "MINT",
        sortOrder: 1,
        isVisible: true,
      },
      {
        id: "sk-docker",
        categoryId: "cat-devops",
        name: "Docker",
        accentTone: "MINT",
        sortOrder: 2,
        isVisible: true,
      },
      {
        id: "sk-terraform",
        categoryId: "cat-devops",
        name: "Terraform IaC",
        accentTone: "MINT",
        sortOrder: 3,
        isVisible: true,
      },
      {
        id: "sk-nginx",
        categoryId: "cat-devops",
        name: "Nginx & FrankenPHP",
        accentTone: "MINT",
        sortOrder: 4,
        isVisible: true,
      },
      {
        id: "sk-linux",
        categoryId: "cat-devops",
        name: "Linux & Supervisor",
        accentTone: "MINT",
        sortOrder: 5,
        isVisible: true,
      },
    ],
  },
  {
    id: "cat-data-iot",
    name: "Database & IoT",
    slug: "database-iot",
    sortOrder: 4,
    skills: [
      {
        id: "sk-pg",
        categoryId: "cat-data-iot",
        name: "PostgreSQL & MySQL",
        accentTone: "SKY",
        sortOrder: 1,
        isVisible: true,
      },
      {
        id: "sk-redis",
        categoryId: "cat-data-iot",
        name: "Redis · Horizon · Reverb",
        accentTone: "CORAL",
        sortOrder: 2,
        isVisible: true,
      },
      {
        id: "sk-esp32",
        categoryId: "cat-data-iot",
        name: "ESP32 & MQTT (Mosquitto)",
        accentTone: "MINT",
        sortOrder: 3,
        isVisible: true,
      },
    ],
  },
];

export const DEFAULT_CERTIFICATES: CertificateDTO[] = [
  {
    id: "cert-lks",
    title: "LKS Cloud Computing — Tingkat Provinsi",
    badgeLabel: "RUNNER-UP · PROVINSI",
    badgeTone: "SKY",
    yearLabel: "2026",
    issueYear: 2026,
    issueMonth: 5,
    issuer: "Issued by Puspresnas · AWS & Cloud Infra",
    credentialId: "LKS-CLOUD-JATIM-2026",
    credentialUrl: null,
    imageUrl: null,
    imageKey: null,
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: "cert-jhic",
    title: "JagoanHosting Infra Competition (JHIC)",
    badgeLabel: "SEMI-FINALIST · INFRA",
    badgeTone: "MINT",
    yearLabel: "JHIC",
    issueYear: 2025,
    issueMonth: 11,
    issuer: "Issued by JagoanHosting · Server & DevOps",
    credentialId: "JHIC-INFRA-2025",
    credentialUrl: null,
    imageUrl: null,
    imageKey: null,
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: "cert-mojogrow",
    title: "MojoGrow — Diskopukmperindag Winner",
    badgeLabel: "1ST WINNER · KOTA",
    badgeTone: "CORAL",
    yearLabel: "2026",
    issueYear: 2026,
    issueMonth: 3,
    issuer: "Advancing to Provincial Level · AI + POS",
    credentialId: "MOJOGROW-2026-01",
    credentialUrl: null,
    imageUrl: null,
    imageKey: null,
    sortOrder: 3,
    isPublished: true,
  },
];

export const DEFAULT_PORTFOLIO_DATA: HomePortfolioPayload = {
  settings: DEFAULT_SETTINGS,
  projects: DEFAULT_PROJECTS,
  milestones: DEFAULT_MILESTONES,
  skillCategories: DEFAULT_SKILL_CATEGORIES,
  certificates: DEFAULT_CERTIFICATES,
};
