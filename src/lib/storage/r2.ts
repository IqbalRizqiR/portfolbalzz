import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { isR2Configured } from "@/lib/env";

let r2Client: S3Client | null = null;

export function getR2Client(): S3Client {
  if (!isR2Configured()) {
    throw new Error("Cloudflare R2 environment variables are not configured.");
  }

  if (!r2Client) {
    r2Client = new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      },
      // Required so browser direct PUT requests to R2 do not fail CRC32 checksum headers
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });
  }

  return r2Client;
}

export function getR2BucketName(): string {
  const bucket = process.env.R2_BUCKET_NAME?.trim();
  if (!bucket) {
    throw new Error("R2_BUCKET_NAME is not configured.");
  }
  return bucket;
}

export function buildPublicAssetUrl(objectKey: string): string {
  const base = (process.env.R2_PUBLIC_BASE_URL ?? "").replace(/\/+$/, "");
  const key = objectKey.replace(/^\/+/, "");
  return `${base}/${key}`;
}

export async function createPresignedPutUrl(input: {
  objectKey: string;
  contentType: string;
  contentLength: number;
  contentDisposition?: string;
}): Promise<string> {
  const client = getR2Client();
  const command = new PutObjectCommand({
    Bucket: getR2BucketName(),
    Key: input.objectKey,
    ContentType: input.contentType,
    ContentLength: input.contentLength,
    ...(input.contentDisposition
      ? { ContentDisposition: input.contentDisposition }
      : {}),
  });

  return getSignedUrl(client, command, { expiresIn: 60 });
}

export async function headR2Object(objectKey: string) {
  const client = getR2Client();
  return client.send(
    new HeadObjectCommand({
      Bucket: getR2BucketName(),
      Key: objectKey,
    })
  );
}

export async function readR2MagicBytes(objectKey: string): Promise<Uint8Array> {
  const client = getR2Client();
  const res = await client.send(
    new GetObjectCommand({
      Bucket: getR2BucketName(),
      Key: objectKey,
      Range: "bytes=0-15",
    })
  );

  if (!res.Body) {
    return new Uint8Array();
  }
  return res.Body.transformToByteArray();
}

export async function deleteR2Object(objectKey: string | null | undefined) {
  if (!objectKey || !isR2Configured()) return;
  try {
    const client = getR2Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: getR2BucketName(),
        Key: objectKey,
      })
    );
  } catch (err) {
    console.warn(`[r2:delete:${objectKey}] failed:`, err);
  }
}
