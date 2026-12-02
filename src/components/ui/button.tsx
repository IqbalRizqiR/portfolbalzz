import * as React from "react";
import { cn } from "./cn";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "glass" | "ghost" | "danger" | "mint";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#38BDF8] text-[#0B0E14] font-semibold hover:bg-[#7DD3FC] shadow-[0_8px_24px_rgba(56,189,248,0.22)]",
      glass:
        "bg-white/[0.06] text-[#F8FAFC] border border-white/[0.14] hover:bg-white/[0.10] hover:border-white/[0.22]",
      ghost:
        "bg-transparent text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.05]",
      danger:
        "bg-[#FB7185]/15 text-[#FB7185] border border-[#FB7185]/30 hover:bg-[#FB7185]/25",
      mint:
        "bg-[#34D399]/15 text-[#34D399] border border-[#34D399]/30 hover:bg-[#34D399]/25",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "px-3.5 py-2 text-xs rounded-[10px]",
      md: "px-5 py-3 text-sm rounded-[12px]",
      lg: "px-6 py-3.5 text-sm rounded-[12px]",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/60",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
