import assert from "node:assert/strict";
import test from "node:test";
import { verifyMagicBytes } from "../storage/magic-bytes";
import { buildObjectKey, validateUploadRequest } from "../storage/policy";
import {
  buildLinkedInAddCertificateUrl,
  buildLinkedInAddProjectUrl,
  buildLinkedInFeedPostUrl,
  buildLinkedInOffsiteShareUrl,
} from "../linkedin";

test("verifyMagicBytes validates PDF, PNG, JPEG, WebP, and AVIF headers", () => {
  // PDF: %PDF-
  assert.equal(
    verifyMagicBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), "application/pdf"),
    true
  );
  // PNG
  assert.equal(
    verifyMagicBytes(
      new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      "image/png"
    ),
    true
  );
  // JPEG
  assert.equal(
    verifyMagicBytes(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), "image/jpeg"),
    true
  );
  // WebP (RIFF....WEBP)
  assert.equal(
    verifyMagicBytes(
      new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]),
      "image/webp"
    ),
    true
  );
  // AVIF (....ftypavif)
  assert.equal(
    verifyMagicBytes(
      new Uint8Array([0, 0, 0, 0x1c, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66]),
      "image/avif"
    ),
    true
  );
});

test("verifyMagicBytes rejects spoofed HTML/EXE/SVG payloads", () => {
  const htmlBytes = new TextEncoder().encode("<html><script>alert(1)</script>");
  assert.equal(verifyMagicBytes(htmlBytes, "image/png"), false);
  assert.equal(verifyMagicBytes(htmlBytes, "application/pdf"), false);
  assert.equal(verifyMagicBytes(htmlBytes, "image/svg+xml"), false);
});

test("validateUploadRequest enforces MIME allowlist, bans SVG, and strips path traversal", () => {
  const svgRejected = validateUploadRequest({
    purpose: "AVATAR",
    filename: "evil.svg",
    contentType: "image/svg+xml",
    sizeBytes: 1024,
  });
  assert.equal(svgRejected.ok, false);

  const oversizedRejected = validateUploadRequest({
    purpose: "AVATAR",
    filename: "big.png",
    contentType: "image/png",
    sizeBytes: 10 * 1024 * 1024,
  });
  assert.equal(oversizedRejected.ok, false);

  const valid = validateUploadRequest({
    purpose: "CV_PDF",
    filename: "../../Iqbal CV 2026.pdf",
    contentType: "application/pdf",
    sizeBytes: 150_000,
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.ext, "pdf");
    assert.equal(valid.sanitizedFilename, "Iqbal-CV-2026.pdf");
  }

  const key = buildObjectKey("AVATAR", "image/webp");
  assert.match(key, /^uploads\/avatars\/\d{4}\/[0-9a-f-]+\.webp$/);

  const certValid = validateUploadRequest({
    purpose: "CERTIFICATE_IMAGE",
    filename: "lks-cloud-2026.png",
    contentType: "image/png",
    sizeBytes: 1_500_000,
  });
  assert.equal(certValid.ok, true);

  const certOversized = validateUploadRequest({
    purpose: "CERTIFICATE_IMAGE",
    filename: "lks-cloud-2026.png",
    contentType: "image/png",
    sizeBytes: 4 * 1024 * 1024,
  });
  assert.equal(certOversized.ok, false);

  const certSvg = validateUploadRequest({
    purpose: "CERTIFICATE_IMAGE",
    filename: "badge.svg",
    contentType: "image/svg+xml",
    sizeBytes: 1024,
  });
  assert.equal(certSvg.ok, false);

  const certKey = buildObjectKey("CERTIFICATE_IMAGE", "image/png");
  assert.match(certKey, /^uploads\/certificates\/\d{4}\/[0-9a-f-]+\.png$/);
});

test("LinkedIn URL builders generate valid zero-OAuth deep links", () => {
  const feedUrl = buildLinkedInFeedPostUrl("Shipped ViviaShop!\nhttps://balzz.dev/projects/viviashop");
  assert.ok(feedUrl.startsWith("https://www.linkedin.com/feed/?"));
  assert.ok(feedUrl.includes("shareActive=true"));
  assert.ok(feedUrl.includes("viviashop"));

  const shareUrl = buildLinkedInOffsiteShareUrl("https://balzz.dev/projects/viviashop");
  assert.equal(
    shareUrl,
    "https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fbalzz.dev%2Fprojects%2Fviviashop"
  );

  assert.equal(
    buildLinkedInAddProjectUrl(),
    "https://www.linkedin.com/in/me/edit/forms/project/new/"
  );

  const certUrl = buildLinkedInAddCertificateUrl({
    name: "LKS Cloud Computing",
    organizationName: "Puspresnas",
    issueYear: 2026,
    issueMonth: 5,
    certId: "LKS-2026",
    certUrl: "https://balzz.dev/verify/lks",
  });
  assert.ok(certUrl.includes("startTask=CERTIFICATION_NAME"));
  assert.ok(certUrl.includes("issueYear=2026"));
  assert.ok(certUrl.includes("issueMonth=5"));
});
