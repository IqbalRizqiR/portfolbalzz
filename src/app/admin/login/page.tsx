"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Lock, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccentPill } from "@/components/ui/accent-pill";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password (or rate limit reached).");
        setLoading(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Authentication failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-[20px] liquid-glass p-7 sm:p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold tracking-tight text-[#F8FAFC]">
            balzz.dev<span className="text-[#38BDF8]">.</span>
          </span>
          <AccentPill tone="SKY">CMS</AccentPill>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-[#F8FAFC]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Live Site
        </Link>
      </div>

      <div className="mt-6">
        <h1 className="text-2xl font-bold text-[#F8FAFC]">Admin Sign In</h1>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Authenticate to manage projects, journey, skills, R2 media, and AI tools.
        </p>
      </div>

      {error && (
        <div className="mt-4 rounded-[12px] border border-[#FB7185]/35 bg-[#FB7185]/10 px-3.5 py-2.5 text-xs text-[#FB7185]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
            Admin Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="rama.ramajr125@gmail.com"
            className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14]/90 px-4 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8]/60 focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="mt-1.5 w-full rounded-[12px] border border-white/[0.1] bg-[#0B0E14]/90 px-4 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8]/60 focus:outline-none"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={loading}
          className="w-full mt-2"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" />
              Enter CMS Workspace
            </>
          )}
        </Button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#0B0E14] px-4 py-12 overflow-hidden">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#38BDF8]/10 blur-[120px]" />
      <React.Suspense
        fallback={
          <div className="h-72 w-full max-w-md rounded-[20px] bg-[#131722] border border-white/[0.08] animate-pulse" />
        }
      >
        <LoginForm />
      </React.Suspense>
    </main>
  );
}
