import * as React from "react";
import { cn } from "./cn";
import type { Tone } from "./accent-pill";

const BAR_COLOR: Record<Tone, string> = {
  SKY: "bg-[#38BDF8]",
  MINT: "bg-[#34D399]",
  CORAL: "bg-[#FB7185]",
};

export function SectionHeading({
  title,
  subtitle,
  tone = "SKY",
  className,
}: {
  title: string;
  subtitle?: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
      <h2 className="text-[28px] sm:text-[34px] font-bold leading-[1.18] tracking-[-0.02em] text-[#F8FAFC]">
        {title}
      </h2>
      <div className={cn("mx-auto mt-3.5 h-[3px] w-10 rounded-full", BAR_COLOR[tone])} />
      {subtitle && (
        <p className="mt-3.5 text-[15px] leading-[1.65] text-[#94A3B8]">{subtitle}</p>
      )}
    </div>
  );
}
