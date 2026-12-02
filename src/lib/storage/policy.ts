import crypto from "crypto";

export type UploadPurposeType =
  | "AVATAR"
  | "PROJECT_COVER"
  | "CERTIFICATE_IMAGE"
  | "CV_PDF"
  | "OG_IMAGE";

export type UploadRule = {
  folder: string;
  maxBytes: number;
  allowedMimeTypes: readonly string[];
  mimeToExt: Record<string, string>;
};

export const UPLOAD_POLICIES: Record<UploadPurposeType, UploadRule> = {
  AVATAR: {
    folder: "avatars",
    maxBytes: 2 * 1024 * 1024, // 2 MB
    allowedMimeTypes: ["image/webp", "image/png", "image/jpeg", "image/avif"],
    mimeToExt: {
      "image/webp": "webp",
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/avif": "avif",
    },
  },
  PROJECT_COVER: {
    folder: "projects",
    maxBytes: 3 * 1024 * 1024, // 3 MB
    allowedMimeTypes: ["image/webp", "image/png", "image/jpeg", "image/avif"],
    mimeToExt: {
      "image/webp": "webp",
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/avif": "avif",
    },
  },
  CERTIFICATE_IMAGE: {
    folder: "certificates",
    maxBytes: 3 * 1024 * 1024, // 3 MB
    allowedMimeTypes: ["image/webp", "image/png", "image/jpeg", "image/avif"],
    mimeToExt: {
      "image/webp": "webp",
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/avif": "avif",
    },
  },
  OG_IMAGE: {
    folder: "og",
    maxBytes: 2 * 1024 * 1024, // 2 MB
    allowedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    mimeToExt: {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/webp": "webp",
    },
  },
  CV_PDF: {
    folder: "cv",
    maxBytes: 5 * 1024 * 1024, // 5 MB
    allowedMimeTypes: ["application/pdf"],
    mimeToExt: {
      "application/pdf": "pdf",
    },
  },
};

export function sanitizeDisplayFilename(filename: string): string {
  const base = filename.split(/[/\\]/).pop() ?? "file";
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 120);
  return cleaned || "upload";
}

export function validateUploadRequest(input: {
  purpose: UploadPurposeType;
  filename: string;
  contentType: string;
  sizeBytes: number;
}): { ok: true; ext: string; sanitizedFilename: string } | { ok: false; error: string } {
  const rule = UPLOAD_POLICIES[input.purpose];
  if (!rule) {
    return { ok: false, error: "Unsupported upload purpose." };
  }

  const normalizedMime = input.contentType.split(";")[0]?.trim().toLowerCase() ?? "";
  if (normalizedMime === "image/svg+xml") {
    return { ok: false, error: "SVG uploads are disabled for security reasons." };
  }

  if (!rule.allowedMimeTypes.includes(normalizedMime)) {
    return {
      ok: false,
      error: `Invalid file type (${normalizedMime}). Allowed: ${rule.allowedMimeTypes.join(", ")}.`,
    };
  }

  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0) {
    return { ok: false, error: "File size must be greater than 0 bytes." };
  }

  if (input.sizeBytes > rule.maxBytes) {
    const mb = (rule.maxBytes / (1024 * 1024)).toFixed(1);
    return { ok: false, error: `File exceeds the ${mb} MB limit for ${input.purpose}.` };
  }

  const ext = rule.mimeToExt[normalizedMime];
  if (!ext) {
    return { ok: false, error: "Could not map MIME type to safe extension." };
  }

  return {
    ok: true,
    ext,
    sanitizedFilename: sanitizeDisplayFilename(input.filename),
  };
}

export function buildObjectKey(purpose: UploadPurposeType, mimeType: string): string {
  const rule = UPLOAD_POLICIES[purpose];
  const normalizedMime = mimeType.split(";")[0]?.trim().toLowerCase() ?? "";
  const ext = rule.mimeToExt[normalizedMime];
  if (!ext) {
    throw new Error(`Unsupported MIME type "${mimeType}" for ${purpose}`);
  }
  const year = new Date().getUTCFullYear();
  return `uploads/${rule.folder}/${year}/${crypto.randomUUID()}.${ext}`;
}
