import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { isGeminiConfigured } from "@/lib/env";
import { checkRateLimit } from "@/lib/redis";
import {
  runBioPolish,
  runCaseStudyArchitect,
  runInquiryReplyAssistant,
  runLinkedInPostDrafter,
  runProjectCopilot,
  runSeoMetaOptimizer,
} from "@/lib/ai/gemini";

const projectCopilotInput = z.object({
  title: z.string().optional(),
  notes: z.string().min(5).max(4000),
  entityId: z.string().optional(),
});

const caseStudyInput = z.object({
  title: z.string().min(2),
  summary: z.string().min(5),
  techStack: z.array(z.string()).default([]),
  entityId: z.string().optional(),
});

const bioPolishInput = z.object({
  headline: z.string().min(3),
  paragraphs: z.array(z.string().min(3)).min(1),
  tone: z.enum(["concise", "technical", "recruiter"]).default("technical"),
});

const seoMetaInput = z.object({
  title: z.string().min(2),
  context: z.string().min(5),
  entityType: z.string().optional(),
  entityId: z.string().optional(),
});

const linkedinPostInput = z.object({
  title: z.string().min(2),
  summary: z.string().min(5),
  techStack: z.array(z.string()).default([]),
  canonicalUrl: z.string().url(),
  tone: z.enum(["technical", "story", "concise"]).default("technical"),
  entityId: z.string().optional(),
});

const inquiryReplyInput = z.object({
  senderName: z.string().min(1),
  subject: z.string().min(1),
  message: z.string().min(2),
  openToWork: z.boolean().default(true),
  ownerName: z.string().default("Iqbal Rizqi Ramadhan"),
  entityId: z.string().optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ action: string }> }
) {
  try {
    const admin = await requireAdmin();

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured. Add it in .env to enable AI features.",
        },
        { status: 503 }
      );
    }

    const rate = await checkRateLimit("rl:ai", 20, "10 m", admin.id);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "AI rate limit reached (20 requests / 10m). Try again shortly." },
        { status: 429 }
      );
    }

    const { action } = await context.params;
    const body = await req.json();

    switch (action) {
      case "project-copilot": {
        const parsed = projectCopilotInput.parse(body);
        return NextResponse.json(await runProjectCopilot(parsed));
      }
      case "case-study-architect": {
        const parsed = caseStudyInput.parse(body);
        return NextResponse.json(await runCaseStudyArchitect(parsed));
      }
      case "bio-polish": {
        const parsed = bioPolishInput.parse(body);
        return NextResponse.json(await runBioPolish(parsed));
      }
      case "seo-meta": {
        const parsed = seoMetaInput.parse(body);
        return NextResponse.json(await runSeoMetaOptimizer(parsed));
      }
      case "linkedin-post": {
        const parsed = linkedinPostInput.parse(body);
        return NextResponse.json(await runLinkedInPostDrafter(parsed));
      }
      case "inquiry-reply": {
        const parsed = inquiryReplyInput.parse(body);
        return NextResponse.json(await runInquiryReplyAssistant(parsed));
      }
      default:
        return NextResponse.json(
          { error: `Unknown AI action: ${action}` },
          { status: 404 }
        );
    }
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid AI request payload.", issues: err.flatten() },
        { status: 400 }
      );
    }
    console.error("[api:admin:ai] error:", err);
    return NextResponse.json(
      { error: "Gemini AI generation failed." },
      { status: 500 }
    );
  }
}
