import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { isDatabaseConfigured, isR2Configured } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/redis";
import { buildObjectKey, validateUploadRequest } from "@/lib/storage/policy";
import { buildPublicAssetUrl, createPresignedPutUrl } from "@/lib/storage/r2";

const presignSchema = z.object({
  purpose: z.enum([
    "AVATAR",
    "PROJECT_COVER",
    "CERTIFICATE_IMAGE",
    "CV_PDF",
    "OG_IMAGE",
  ]),
  filename: z.string().min(1).max(200),
  contentType: z.string().min(3).max(120),
  sizeBytes: z.number().int().positive(),
});

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();

    if (!isR2Configured() || !isDatabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Cloudflare R2 or Database is not configured in environment variables.",
        },
        { status: 503 }
      );
    }

    const rate = await checkRateLimit("rl:upload", 30, "10 m", admin.id);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Upload rate limit exceeded. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = presignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid upload metadata.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const validation = validateUploadRequest(parsed.data);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const normalizedMime = parsed.data.contentType.split(";")[0]!.trim().toLowerCase();
    const objectKey = buildObjectKey(parsed.data.purpose, normalizedMime);
    const publicUrl = buildPublicAssetUrl(objectKey);

    const contentDisposition =
      parsed.data.purpose === "CV_PDF"
        ? `inline; filename="${validation.sanitizedFilename}"`
        : undefined;

    const uploadUrl = await createPresignedPutUrl({
      objectKey,
      contentType: normalizedMime,
      contentLength: parsed.data.sizeBytes,
      contentDisposition,
    });

    const asset = await prisma.mediaAsset.create({
      data: {
        objectKey,
        publicUrl,
        purpose: parsed.data.purpose,
        mimeType: normalizedMime,
        sizeBytes: parsed.data.sizeBytes,
        originalFilename: validation.sanitizedFilename,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      assetId: asset.id,
      uploadUrl,
      objectKey,
      publicUrl,
      requiredHeaders: {
        "Content-Type": normalizedMime,
        ...(contentDisposition ? { "Content-Disposition": contentDisposition } : {}),
      },
      expiresIn: 60,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("[uploads:presign] error:", err);
    return NextResponse.json(
      { error: "Failed to generate pre-signed upload URL." },
      { status: 500 }
    );
  }
}
