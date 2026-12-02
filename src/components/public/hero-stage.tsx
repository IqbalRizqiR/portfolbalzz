"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import type { SiteSettingsDTO } from "@/lib/default-data";
import { TONE_STYLES } from "@/components/ui/accent-pill";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";

export function HeroStage({
  settings,
  onOpenContact,
}: {
  settings: SiteSettingsDTO;
  onOpenContact: () => void;
}) {
  const [avatarError, setAvatarError] = React.useState(false);

  React.useEffect(() => {
    setAvatarError(false);
  }, [settings.avatarUrl]);

  const topRightChip = settings.heroFloatingChips.find(
    (c) => c.position === "top-right"
  );
  const bottomLeftChip = settings.heroFloatingChips.find(
    (c) => c.position === "bottom-left"
  );

  return (
    <section className="relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28">
      {/* Subtle radial glow matching FigCraft canvas */}
      <div className="pointer-events-none absolute top-16 right-[10%] h-[360px] w-[360px] rounded-full bg-[#38BDF8]/[0.07] blur-[120px]" />

      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy & CTAs */}
          <div className="lg:col-span-7">
            <div className="mb-2 inline-flex items-center gap-2 text-xs text-[#94A3B8]">
              <span>
                Hey, I&apos;m {settings.ownerName.split(" ").slice(0, 2).join(" ")} ·{" "}
                <strong className="font-medium text-[#F8FAFC]">
                  {settings.openToWork
                    ? settings.availabilityLabel
                    : "Currently Booked"}
                </strong>
              </span>
            </div>

            <h1 className="text-[36px] sm:text-[48px] lg:text-[52px] font-bold leading-[1.12] tracking-[-0.025em] text-[#F8FAFC]">
              {settings.heroHeadline}
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-[1.68] text-[#94A3B8]">
              {settings.heroDescription}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="#projects">
                <Button variant="primary" size="lg">
                  {settings.heroPrimaryCta}
                </Button>
              </Link>
              <Button variant="glass" size="lg" onClick={onOpenContact}>
                {settings.heroSecondaryCta}
              </Button>
            </div>
          </div>

          {/* Right Floating Photo & Code Stage */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-[420px] pt-6 pb-12 sm:pb-14">
              {/* Top-Right Floating Chip */}
              {topRightChip && (
                <div className="absolute -top-1 right-0 z-20 rounded-full bg-[#131722]/95 border border-white/[0.12] px-3.5 py-1.5 shadow-xl backdrop-blur-md">
                  <div className="flex items-center gap-2 text-[11px] font-medium text-[#F8FAFC]">
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        TONE_STYLES[topRightChip.tone]?.dot ?? "bg-[#34D399]"
                      )}
                    />
                    {topRightChip.label}
                  </div>
                </div>
              )}

              {/* Left Floating Chip */}
              {bottomLeftChip && (
                <div className="absolute left-0 sm:-left-6 top-1/2 -translate-y-1/2 z-20 rounded-full bg-[#131722]/95 border border-white/[0.12] px-3.5 py-1.5 shadow-xl backdrop-blur-md">
                  <div className="flex items-center gap-2 text-[11px] font-medium text-[#F8FAFC]">
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        TONE_STYLES[bottomLeftChip.tone]?.dot ?? "bg-[#38BDF8]"
                      )}
                    />
                    {bottomLeftChip.label}
                  </div>
                </div>
              )}

              {/* Floating Portrait Card */}
              <div className="relative ml-auto w-[88%] rounded-[20px] border border-white/[0.1] bg-[#131722]/90 p-7 text-center shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
                <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#38BDF8]/60 bg-[#0B0E14] shadow-[0_0_32px_rgba(56,189,248,0.18)]">
                  {settings.avatarUrl && !avatarError ? (
                    <Image
                      src={settings.avatarUrl}
                      alt={settings.ownerName}
                      width={96}
                      height={96}
                      unoptimized
                      priority
                      onError={() => setAvatarError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-[#F8FAFC]">
                      {settings.ownerInitials}
                    </span>
                  )}
                </div>

                <h2 className="mt-4 text-lg font-bold text-[#F8FAFC]">
                  {settings.ownerName}
                </h2>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  {settings.roleTitle} · {settings.location}
                </p>

                {!settings.avatarUrl && (
                  <p className="mt-4 font-mono text-[10px] text-[#64748B]">
                    [ Profile Avatar Configurable in Admin ]
                  </p>
                )}
              </div>

              {/* Floating Code Accent Card */}
              <div className="relative z-10 -mt-8 mr-auto w-[84%] rounded-[14px] border border-white/[0.12] bg-[#0B0E14]/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FB7185]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FBBF24]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#34D399]" />
                  </div>
                  <span className="font-mono text-[10px] text-[#64748B]">
                    {settings.heroCodeFilename}
                  </span>
                </div>
                <pre className="mt-3 overflow-x-auto font-mono text-[11px] leading-[1.6] text-[#38BDF8]">
                  <code>{settings.heroCodeSnippet}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
