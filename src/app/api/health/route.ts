import { NextResponse } from "next/server";
import { isDatabaseConfigured, isR2Configured } from "@/lib/env";
import { getCacheHealth } from "@/lib/cache";
import { prisma } from "@/lib/prisma";

export async function GET() {
  let dbStatus: { configured: boolean; connected: boolean; latencyMs: number | null } = {
    configured: isDatabaseConfigured(),
    connected: false,
    latencyMs: null,
  };

  if (dbStatus.configured) {
    const start = Date.now();
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbStatus = {
        configured: true,
        connected: true,
        latencyMs: Date.now() - start,
      };
    } catch {
      dbStatus = { configured: true, connected: false, latencyMs: null };
    }
  }

  const redis = await getCacheHealth();

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    database: dbStatus,
    redis,
    r2Configured: isR2Configured(),
  });
}
