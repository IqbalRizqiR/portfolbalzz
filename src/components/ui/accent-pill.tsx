import * as React from "react";
import { cn } from "./cn";

export type Tone = "SKY" | "MINT" | "CORAL";

export const TONE_STYLES: Record<
  Tone,
  {
    pill: string;
    dot: string;
    text: string;
    banner: string;
    border: string;
  }
> = {
  SKY: {
    pill: "bg-[#38BDF8]/[0.13] text-[#38BDF8] border-[#38BDF8]/[0.28]",
    dot: "bg-[#38BDF8]",
    text: "text-[#38BDF8]",
    banner: "from-[#38BDF8]/[0.15] via-[#38BDF8]/[0.05] to-[#131722]",
    border: "border-[#38BDF8]/30",
  },
  MINT: {
    pill: "bg-[#34D399]/[0.13] text-[#34D399] border-[#34D399]/[0.28]",
    dot: "bg-[#34D399]",
    text: "text-[#34D399]",
    banner: "from-[#34D399]/[0.15] via-[#34D399]/[0.05] to-[#131722]",
    border: "border-[#34D399]/30",
  },
  CORAL: {
    pill: "bg-[#FB7185]/[0.13] text-[#FB7185] border-[#FB7185]/[0.28]",
    dot: "bg-[#FB7185]",
    text: "text-[#FB7185]",
    banner: "from-[#FB7185]/[0.15] via-[#FB7185]/[0.05] to-[#131722]",
    border: "border-[#FB7185]/30",
  },
};

export function AccentPill({
  tone = "SKY",
  dot = false,
  children,
  className,
}: {
  tone?: Tone;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const styles = TONE_STYLES[tone] ?? TONE_STYLES.SKY;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium leading-none tracking-wide",
        styles.pill,
        className
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", styles.dot)} />}
      {children}
    </span>
  );
}
