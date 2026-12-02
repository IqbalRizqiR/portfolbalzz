import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { isDatabaseConfigured, isR2Configured } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { verifyMagicBytes } from "@/lib/storage/magic-bytes";
import { UPLOAD_POLICIES } from "@/lib/storage/policy";
import {
  deleteR2Object,
  headR2Object,
  readR2MagicBytes,
} from "@/lib/storage/r2";

const confirmSchema = z.object({
  assetId: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();

    if (!isR2Configured() || !isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Cloudflare R2 or Database is not configured." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = confirmSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Missing assetId." }, { status: 400 });
    }

    const asset = await prisma.mediaAsset.findUnique({
      where: { id: parsed.data.assetId },
    });

    if (!asset || asset.status !== "PENDING") {
      return NextResponse.json(
        { error: "Pending media asset not found." },
        { status: 404 }
      );
    }

    const rule = UPLOAD_POLICIES[asset.purpose];

    let head;
    try {
      head = await headR2Object(asset.objectKey);
    } catch {
      await prisma.mediaAsset.update({
        where: { id: asset.id },
        data: { status: "DELETED" },
      });
      return NextResponse.json(
        { error: "Uploaded object was not found in Cloudflare R2." },
        { status: 400 }
      );
    }

    const actualSize = Number(head.ContentLength ?? 0);
    const actualMime = (head.ContentType ?? "").split(";")[0]?.trim().toLowerCase();

    if (
      actualSize <= 0 ||
      actualSize > rule.maxBytes ||
      actualMime !== asset.mimeType
    ) {
      await deleteR2Object(asset.objectKey);
      await prisma.mediaAsset.update({
        where: { id: asset.id },
        data: { status: "DELETED" },
      });
      return NextResponse.json(
        {
          error:
            "Uploaded object violated size or Content-Type policy and was deleted.",
        },
        { status: 400 }
      );
    }

    const leadingBytes = await readR2MagicBytes(asset.objectKey);
    const validSignature = verifyMagicBytes(leadingBytes, asset.mimeType);

    if (!validSignature) {
      await deleteR2Object(asset.objectKey);
      await prisma.mediaAsset.update({
        where: { id: asset.id },
        data: { status: "DELETED" },
      });
      return NextResponse.json(
        {
          error:
            "File magic bytes do not match declared MIME type. Spoofed upload rejected and purged.",
        },
        { status: 400 }
      );
    }

    const verified = await prisma.mediaAsset.update({
      where: { id: asset.id },
      data: {
        status: "VERIFIED",
        sizeBytes: actualSize,
      },
    });

    return NextResponse.json({
      assetId: verified.id,
      objectKey: verified.objectKey,
      publicUrl: verified.publicUrl,
      mimeType: verified.mimeType,
      sizeBytes: verified.sizeBytes,
      originalFilename: verified.originalFilename,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("[uploads:confirm] error:", err);
    return NextResponse.json(
      { error: "Failed to verify uploaded object." },
      { status: 500 }
    );
  }
}
