import * as React from "react";
import { cn } from "./cn";

export function SurfaceCard({
  className,
  children,
  elevated = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { elevated?: boolean }) {
  return (
    <div
      className={cn(
        elevated
          ? "bg-[#1B2130] rounded-[14px] border border-white/[0.08]"
          : "bg-[#131722] rounded-[16px] border border-white/[0.08]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
