import { GoogleGenAI, Type } from "@google/genai";
import { z } from "zod";
import { isDatabaseConfigured, isGeminiConfigured } from "@/lib/env";
import { prisma } from "@/lib/prisma";

let genAiClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI {
  if (!isGeminiConfigured()) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }
  if (!genAiClient) {
    genAiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return genAiClient;
}

function getModelName(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
}

async function generateStructured<T>(params: {
  feature: string;
  systemInstruction: string;
  prompt: string;
  responseJsonSchema: Record<string, unknown>;
  zodSchema: z.ZodType<T>;
  entityType?: string;
  entityId?: string;
}): Promise<T> {
  const ai = getGenAI();
  const model = getModelName();
  const started = Date.now();

  const response = await ai.models.generateContent({
    model,
    contents: params.prompt,
    config: {
      systemInstruction: params.systemInstruction,
      responseMimeType: "application/json",
      responseJsonSchema: params.responseJsonSchema,
      temperature: 0.45,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  const parsedJson = JSON.parse(text);
  const validated = params.zodSchema.parse(parsedJson);

  if (isDatabaseConfigured()) {
    const usage = response.usageMetadata;
    void prisma.aiGenerationLog
      .create({
        data: {
          feature: params.feature,
          model,
          promptTokens: usage?.promptTokenCount ?? 0,
          outputTokens: usage?.candidatesTokenCount ?? 0,
          latencyMs: Date.now() - started,
          entityType: params.entityType,
          entityId: params.entityId,
        },
      })
      .catch(() => {});
  }

  return validated;
}

export async function runProjectCopilot(input: {
  title?: string;
  notes: string;
  entityId?: string;
}) {
  const zodSchema = z.object({
    shortSummary: z.string(),
    techStack: z.array(z.string()).max(8),
    telemetryTag: z.string(),
    telemetrySnippet: z.string(),
    statusBadge: z.string(),
  });

  return generateStructured({
    feature: "project-copilot",
    entityType: "Project",
    entityId: input.entityId,
    systemInstruction:
      "You are a concise Senior Staff Engineer polishing portfolio project cards for balzz.dev. Avoid buzzword fluff. Write punchy technical summaries (1-2 sentences, max 160 chars) and crisp 2-line terminal telemetry snippets.",
    prompt: `Project title: ${input.title || "Untitled"}\nRough engineering notes:\n${input.notes}`,
    responseJsonSchema: {
      type: Type.OBJECT,
      properties: {
        shortSummary: { type: Type.STRING },
        techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
        telemetryTag: { type: Type.STRING },
        telemetrySnippet: { type: Type.STRING },
        statusBadge: { type: Type.STRING },
      },
      required: [
        "shortSummary",
        "techStack",
        "telemetryTag",
        "telemetrySnippet",
        "statusBadge",
      ],
    },
    zodSchema,
  });
}

export async function runCaseStudyArchitect(input: {
  title: string;
  summary: string;
  techStack: string[];
  entityId?: string;
}) {
  const zodSchema = z.object({
    caseStudySubtitle: z.string(),
    architectureNodes: z
      .array(
        z.object({
          step: z.string(),
          title: z.string(),
          subtitle: z.string(),
          highlighted: z.boolean(),
          tone: z.enum(["SKY", "MINT", "CORAL"]),
        })
      )
      .min(3)
      .max(4),
    devopsLayerStack: z.string(),
    appDecisions: z.array(z.string()).min(2).max(4),
    infraDecisions: z.array(z.string()).min(2).max(4),
  });

  return generateStructured({
    feature: "case-study-architect",
    entityType: "Project",
    entityId: input.entityId,
    systemInstruction:
      "You are a Solutions Architect creating a 4-stage System Architecture Flow blueprint (Clients -> Edge/Proxy -> Core Runtime -> Data/Queue) and concrete application/infrastructure engineering highlights.",
    prompt: `Project: ${input.title}\nSummary: ${input.summary}\nTech Stack: ${input.techStack.join(", ")}`,
    responseJsonSchema: {
      type: Type.OBJECT,
      properties: {
        caseStudySubtitle: { type: Type.STRING },
        architectureNodes: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              step: { type: Type.STRING },
              title: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              highlighted: { type: Type.BOOLEAN },
              tone: { type: Type.STRING, enum: ["SKY", "MINT", "CORAL"] },
            },
            required: ["step", "title", "subtitle", "highlighted", "tone"],
          },
        },
        devopsLayerStack: { type: Type.STRING },
        appDecisions: { type: Type.ARRAY, items: { type: Type.STRING } },
        infraDecisions: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: [
        "caseStudySubtitle",
        "architectureNodes",
        "devopsLayerStack",
        "appDecisions",
        "infraDecisions",
      ],
    },
    zodSchema,
  });
}

export async function runBioPolish(input: {
  headline: string;
  paragraphs: string[];
  tone: "concise" | "technical" | "recruiter";
}) {
  const zodSchema = z.object({
    headline: z.string(),
    paragraphs: z.array(z.string()).min(1).max(4),
  });

  return generateStructured({
    feature: "bio-polish",
    entityType: "SiteSettings",
    systemInstruction:
      "You refine software engineer portfolio copy so it sounds humble, authentic, and technically credible without generic AI clichés.",
    prompt: `Target tone: ${input.tone}\nCurrent headline: ${input.headline}\nCurrent paragraphs:\n${input.paragraphs.join("\n\n")}`,
    responseJsonSchema: {
      type: Type.OBJECT,
      properties: {
        headline: { type: Type.STRING },
        paragraphs: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["headline", "paragraphs"],
    },
    zodSchema,
  });
}

export async function runSeoMetaOptimizer(input: {
  title: string;
  context: string;
  entityType?: string;
  entityId?: string;
}) {
  const zodSchema = z.object({
    metaTitle: z.string(),
    metaDescription: z.string(),
    metaKeywords: z.array(z.string()).max(10),
  });

  return generateStructured({
    feature: "seo-meta",
    entityType: input.entityType,
    entityId: input.entityId,
    systemInstruction:
      "Generate crisp SEO metadata: metaTitle strictly <= 60 characters, metaDescription strictly <= 155 characters, and targeted engineering keywords.",
    prompt: `Page/Project Title: ${input.title}\nContext:\n${input.context}`,
    responseJsonSchema: {
      type: Type.OBJECT,
      properties: {
        metaTitle: { type: Type.STRING },
        metaDescription: { type: Type.STRING },
        metaKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["metaTitle", "metaDescription", "metaKeywords"],
    },
    zodSchema,
  });
}

export async function runLinkedInPostDrafter(input: {
  title: string;
  summary: string;
  techStack: string[];
  canonicalUrl: string;
  tone: "technical" | "story" | "concise";
  entityId?: string;
}) {
  const zodSchema = z.object({
    hook: z.string(),
    body: z.string(),
    hashtags: z.array(z.string()).max(5),
    fullPost: z.string(),
  });

  return generateStructured({
    feature: "linkedin-post",
    entityType: "Project",
    entityId: input.entityId,
    systemInstruction:
      "Write a high-signal LinkedIn engineering post for an Indonesian Fullstack & DevOps engineer. Avoid cringe hype or excessive emojis. Include a sharp 1-line hook under 180 chars, 3-4 concrete architecture/impact bullets, the live link, and 3-5 relevant hashtags.",
    prompt: `Tone: ${input.tone}\nProject: ${input.title}\nSummary: ${input.summary}\nStack: ${input.techStack.join(", ")}\nLink: ${input.canonicalUrl}`,
    responseJsonSchema: {
      type: Type.OBJECT,
      properties: {
        hook: { type: Type.STRING },
        body: { type: Type.STRING },
        hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
        fullPost: { type: Type.STRING },
      },
      required: ["hook", "body", "hashtags", "fullPost"],
    },
    zodSchema,
  });
}

export async function runInquiryReplyAssistant(input: {
  senderName: string;
  subject: string;
  message: string;
  openToWork: boolean;
  ownerName: string;
  entityId?: string;
}) {
  const zodSchema = z.object({
    subject: z.string(),
    replyBody: z.string(),
  });

  return generateStructured({
    feature: "inquiry-reply",
    entityType: "Inquiry",
    entityId: input.entityId,
    systemInstruction:
      "Draft a polite, concise, professional email reply from a Fullstack & DevOps engineer. Keep it warm, direct, and actionable.",
    prompt: `Owner: ${input.ownerName}\nOpen to work: ${input.openToWork}\nSender: ${input.senderName}\nOriginal Subject: ${input.subject}\nMessage:\n${input.message}`,
    responseJsonSchema: {
      type: Type.OBJECT,
      properties: {
        subject: { type: Type.STRING },
        replyBody: { type: Type.STRING },
      },
      required: ["subject", "replyBody"],
    },
    zodSchema,
  });
}
