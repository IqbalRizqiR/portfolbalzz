import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { invalidatePortfolioCache } from "@/lib/cache";
import { isDatabaseConfigured } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    await requireAdmin();

    const body = (await req.json().catch(() => ({}))) as {
      triggerWebhook?: boolean;
      slugs?: string[];
    };

    let allSlugs = body.slugs ?? [];
    if (allSlugs.length === 0 && isDatabaseConfigured()) {
      const projects = await prisma.project.findMany({
        select: { slug: true },
      });
      allSlugs = projects.map((p) => p.slug);
    }

    await invalidatePortfolioCache({
      scopes: ["all"],
      slugs: allSlugs,
    });

    let webhookTriggered = false;
    if (body.triggerWebhook && isDatabaseConfigured()) {
      const settings = await prisma.siteSettings.findUnique({
        where: { id: "default" },
        select: { deployWebhookUrl: true },
      });
      const hookUrl =
        settings?.deployWebhookUrl || process.env.DEPLOY_WEBHOOK_URL;
      if (hookUrl) {
        const res = await fetch(hookUrl, { method: "POST" }).catch(() => null);
        webhookTriggered = Boolean(res?.ok);
      }
    }

    return NextResponse.json({
      ok: true,
      purgedSlugs: allSlugs.length,
      webhookTriggered,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("[api:admin:cache:purge] error:", err);
    return NextResponse.json(
      { error: "Failed to purge cache." },
      { status: 500 }
    );
  }
}
