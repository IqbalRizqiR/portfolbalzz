"use client";

import * as React from "react";
import NextImage from "next/image";
import {
  UploadCloud,
  FileText,
  Image as ImageIcon,
  Loader2,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import type { UploadPurposeType } from "@/lib/storage/policy";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/components/ui/cn";

export function R2Uploader({
  purpose,
  label,
  accept,
  maxLabel,
  currentUrl,
  currentFilename,
  onUploaded,
  onClear,
}: {
  purpose: UploadPurposeType;
  label: string;
  accept: string;
  maxLabel: string;
  currentUrl: string | null;
  currentFilename?: string | null;
  onUploaded: (result: {
    publicUrl: string;
    objectKey: string;
    originalFilename: string;
  }) => void;
  onClear?: () => void;
}) {
  const toast = useToast();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [previewError, setPreviewError] = React.useState(false);
  const [justUploaded, setJustUploaded] = React.useState(false);

  React.useEffect(() => {
    setPreviewError(false);
  }, [currentUrl]);

  async function processFile(file: File) {
    setUploading(true);
    try {
      const presignRes = await fetch("/api/admin/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          purpose,
          filename: file.name,
          contentType: file.type,
          sizeBytes: file.size,
        }),
      });

      const presignData = await presignRes.json();
      if (!presignRes.ok) {
        throw new Error(presignData.error || "Failed to request pre-signed URL.");
      }

      const putRes = await fetch(presignData.uploadUrl, {
        method: "PUT",
        headers: presignData.requiredHeaders,
        body: file,
      });

      if (!putRes.ok) {
        throw new Error(
          `Direct Cloudflare R2 upload failed (${putRes.status}). Check bucket CORS.`
        );
      }

      const confirmRes = await fetch("/api/admin/uploads/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetId: presignData.assetId }),
      });

      const confirmData = await confirmRes.json();
      if (!confirmRes.ok) {
        throw new Error(confirmData.error || "Server magic-byte check failed.");
      }

      setPreviewError(false);
      setJustUploaded(true);
      onUploaded({
        publicUrl: confirmData.publicUrl,
        objectKey: confirmData.objectKey,
        originalFilename: confirmData.originalFilename,
      });
      toast.push("success", `${label} verified on R2. Click Save to publish!`);
    } catch (err) {
      toast.push(
        "error",
        err instanceof Error ? err.message : "Upload failed."
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const isImage = purpose !== "CV_PDF";

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
          {label}
        </span>
        <span className="font-mono text-[10px] text-[#64748B]">{maxLabel}</span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) void processFile(f);
        }}
        onClick={() => !uploading && inputRef.current?.click()}
        className={cn(
          "flex flex-col items-center justify-center rounded-[12px] border border-dashed px-4 py-5 text-center transition-colors cursor-pointer",
          dragging
            ? "border-[#38BDF8] bg-[#38BDF8]/10"
            : "border-white/[0.12] bg-[#0B0E14]/70 hover:border-[#38BDF8]/50"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void processFile(f);
          }}
        />
        {uploading ? (
          <div className="flex items-center gap-2 text-xs text-[#38BDF8]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing &amp; verifying magic bytes on R2...
          </div>
        ) : (
          <>
            <UploadCloud className="h-5 w-5 text-[#38BDF8]" />
            <p className="mt-2 text-xs text-[#F8FAFC]">
              Drop file or <span className="text-[#38BDF8] underline">browse</span>
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-[#64748B]">
              Pre-signed R2 direct upload · MIME &amp; signature verified
            </p>
          </>
        )}
      </div>

      {currentUrl && (
        <div className="rounded-[12px] border border-white/[0.08] bg-[#1B2130]/65 p-3 space-y-2.5">
          {isImage && !previewError && purpose === "AVATAR" && (
            <div className="flex items-center gap-3.5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#38BDF8]/50 bg-[#0B0E14]">
                <NextImage
                  src={currentUrl}
                  alt={label}
                  fill
                  unoptimized
                  className="object-cover"
                  onError={() => setPreviewError(true)}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#34D399]">
                  ● Live Avatar Preview
                </div>
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block truncate text-xs text-[#F8FAFC] hover:text-[#38BDF8]"
                >
                  {currentFilename || currentUrl}
                </a>
              </div>
              {onClear && (
                <button
                  type="button"
                  onClick={() => {
                    setJustUploaded(false);
                    onClear();
                  }}
                  aria-label="Remove asset"
                  className="rounded p-1.5 text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#FB7185] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          {isImage && !previewError && purpose !== "AVATAR" && (
            <div className="relative aspect-[16/10] max-h-44 w-full overflow-hidden rounded-[10px] border border-white/[0.08] bg-[#0B0E14]">
              <NextImage
                src={currentUrl}
                alt={label}
                fill
                unoptimized
                className="object-cover"
                onError={() => setPreviewError(true)}
              />
            </div>
          )}

          {isImage && previewError && (
            <div className="flex items-center gap-2 rounded-[10px] border border-[#FB7185]/35 bg-[#FB7185]/10 px-3 py-2 text-xs text-[#FB7185]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                Image uploaded, but preview failed to load from R2 public URL.
              </span>
            </div>
          )}

          {(!isImage || purpose !== "AVATAR" || previewError) && (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {purpose === "CV_PDF" ? (
                  <FileText className="h-4 w-4 shrink-0 text-[#34D399]" />
                ) : (
                  <ImageIcon className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                )}
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="truncate text-xs text-[#F8FAFC] hover:text-[#38BDF8]"
                >
                  {currentFilename || currentUrl}
                </a>
              </div>
              {onClear && (
                <button
                  type="button"
                  onClick={() => {
                    setJustUploaded(false);
                    onClear();
                  }}
                  aria-label="Remove asset"
                  className="rounded p-1 text-[#94A3B8] hover:text-[#FB7185] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          {justUploaded && (
            <div className="font-mono text-[10px] text-[#38BDF8]">
              Remember to click Save to publish changes to the live site.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
