"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Mail, Check, Trash2, Loader2 } from "lucide-react";
import type { InquiryDTO } from "@/lib/default-data";
import { AccentPill } from "@/components/ui/accent-pill";
import { Button } from "@/components/ui/button";
import {
  deleteInquiryAction,
  updateInquiryStatusAction,
} from "@/actions/portfolio";
import { useToast } from "@/components/ui/toast";

export function InquiriesManager({
  initialInquiries,
  ownerName,
  openToWork,
}: {
  initialInquiries: InquiryDTO[];
  ownerName: string;
  openToWork: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [selected, setSelected] = React.useState<InquiryDTO | null>(
    initialInquiries[0] ?? null
  );
  const [draftReply, setDraftReply] = React.useState(
    initialInquiries[0]?.aiSuggestedReply ?? ""
  );
  const [drafting, setDrafting] = React.useState(false);

  React.useEffect(() => {
    setDraftReply(selected?.aiSuggestedReply ?? "");
  }, [selected]);

  async function draftWithGemini() {
    if (!selected) return;
    setDrafting(true);
    try {
      const res = await fetch("/api/admin/ai/inquiry-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: selected.senderName,
          subject: selected.subject,
          message: selected.message,
          openToWork,
          ownerName,
          entityId: selected.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to draft reply.");
      setDraftReply(data.replyBody);
      if (!selected.id.startsWith("sample-")) {
        await updateInquiryStatusAction(
          selected.id,
          selected.status,
          data.replyBody
        );
      }
      toast.push("success", "Gemini drafted a tailored response.");
    } catch (err) {
      toast.push("error", err instanceof Error ? err.message : "AI error.");
    } finally {
      setDrafting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#F8FAFC]">Inquiries Inbox</h1>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Review visitor inquiries and draft smart replies with Gemini.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-[16px] border border-white/[0.08] bg-[#131722] divide-y divide-white/[0.06]">
          {initialInquiries.length === 0 && (
            <div className="p-6 text-xs text-[#64748B]">No inquiries yet.</div>
          )}
          {initialInquiries.map((inq) => (
            <button
              key={inq.id}
              type="button"
              onClick={() => setSelected(inq)}
              className="w-full p-4 text-left hover:bg-white/[0.03] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#F8FAFC]">
                  {inq.senderName}
                </span>
                <AccentPill
                  tone={
                    inq.status === "UNREAD"
                      ? "CORAL"
                      : inq.status === "REPLIED"
                      ? "MINT"
                      : "SKY"
                  }
                >
                  {inq.status}
                </AccentPill>
              </div>
              <div className="mt-1 text-xs text-[#38BDF8]">{inq.subject}</div>
              <p className="mt-1 line-clamp-2 text-xs text-[#94A3B8]">
                {inq.message}
              </p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-7 rounded-[16px] border border-white/[0.08] bg-[#131722] p-6">
          {!selected ? (
            <div className="text-xs text-[#64748B]">
              Select an inquiry to view details.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#F8FAFC]">
                    {selected.subject}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-[#94A3B8]">
                    From: {selected.senderName} &lt;{selected.senderEmail}&gt;
                  </p>
                </div>

                {!selected.id.startsWith("sample-") && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="mint"
                      size="sm"
                      onClick={async () => {
                        await updateInquiryStatusAction(selected.id, "REPLIED");
                        toast.push("success", "Marked as Replied.");
                        router.refresh();
                      }}
                    >
                      <Check className="h-3.5 w-3.5" /> Mark Replied
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={async () => {
                        await deleteInquiryAction(selected.id);
                        toast.push("success", "Inquiry deleted.");
                        setSelected(null);
                        router.refresh();
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="rounded-[12px] border border-white/[0.06] bg-[#0B0E14] p-4 text-sm leading-relaxed text-[#E2E8F0]">
                {selected.message}
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase text-[#38BDF8]">
                    GEMINI SMART REPLY DRAFTER
                  </span>
                  <Button
                    variant="glass"
                    size="sm"
                    disabled={drafting}
                    onClick={draftWithGemini}
                  >
                    {drafting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
                    )}
                    Draft Reply
                  </Button>
                </div>

                <textarea
                  rows={6}
                  value={draftReply}
                  onChange={(e) => setDraftReply(e.target.value)}
                  placeholder="Click Draft Reply to generate a tailored response with Gemini..."
                  className="w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14] p-3.5 text-xs leading-relaxed text-[#F8FAFC]"
                />

                <a
                  href={`mailto:${selected.senderEmail}?subject=${encodeURIComponent(
                    `Re: ${selected.subject}`
                  )}&body=${encodeURIComponent(draftReply)}`}
                >
                  <Button variant="primary" size="md">
                    <Mail className="h-4 w-4" />
                    Open in Mail Client
                  </Button>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
