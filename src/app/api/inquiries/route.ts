import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/redis";
import { invalidatePortfolioCache } from "@/lib/cache";

const inquirySchema = z.object({
  senderName: z.string().trim().min(2).max(100),
  senderEmail: z.string().trim().email().max(150),
  subject: z.string().trim().min(2).max(150).default("Portfolio Inquiry"),
  message: z.string().trim().min(10).max(4000),
  website: z.string().optional(), // honeypot
});

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

    const rate = await checkRateLimit("rl:inquiry", 3, "10 m", ip);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many messages sent. Please try again in 10 minutes." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your name, email, and message fields." },
        { status: 400 }
      );
    }

    // Silent drop if honeypot is filled
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured yet." },
        { status: 503 }
      );
    }

    const ipHash = crypto
      .createHash("sha256")
      .update(ip)
      .digest("hex")
      .slice(0, 24);

    const saved = await prisma.inquiry.create({
      data: {
        senderName: parsed.data.senderName,
        senderEmail: parsed.data.senderEmail,
        subject: parsed.data.subject,
        message: parsed.data.message,
        source: "contact-modal",
        status: "UNREAD",
        ipHash,
      },
    });

    await invalidatePortfolioCache({ scopes: ["adminKpis"] });

    return NextResponse.json({ ok: true, id: saved.id }, { status: 201 });
  } catch (err) {
    console.error("[api:inquiries] error:", err);
    return NextResponse.json(
      { error: "Failed to submit inquiry." },
      { status: 500 }
    );
  }
}
