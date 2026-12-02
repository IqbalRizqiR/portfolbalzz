"use client";

import * as React from "react";
import { Send, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function ContactModal({
  open,
  onClose,
  ownerEmail,
}: {
  open: boolean;
  onClose: () => void;
  ownerEmail: string;
}) {
  const toast = useToast();
  const [senderName, setSenderName] = React.useState("");
  const [senderEmail, setSenderEmail] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [website, setWebsite] = React.useState(""); // Honeypot
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          senderEmail,
          subject: subject || "Portfolio Inquiry",
          message,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not send inquiry.");
      }

      toast.push("success", "Inquiry sent! Expect a reply within 24h (WIB).");
      setSenderName("");
      setSenderEmail("");
      setSubject("");
      setMessage("");
      onClose();
    } catch (err) {
      toast.push(
        "error",
        err instanceof Error ? err.message : "Failed to send message."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Send an Inquiry"
      subtitle={`Direct message to ${ownerEmail} · Usually replies < 24h (WIB)`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Honeypot anti-spam field */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
              Your Name
            </label>
            <input
              type="text"
              required
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Budi Santoso"
              className="mt-1.5 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8]/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
              Email
            </label>
            <input
              type="email"
              required
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="you@company.com"
              className="mt-1.5 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8]/60 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
            Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Internship / Fullstack Product / DevOps Consulting"
            className="mt-1.5 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8]/60 focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
            Message
          </label>
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell me about your project, timeline, or engineering role..."
            className="mt-1.5 w-full rounded-[10px] border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8]/60 focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send Message
              </>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
