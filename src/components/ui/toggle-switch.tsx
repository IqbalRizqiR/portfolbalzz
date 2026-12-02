"use client";

import * as React from "react";
import { cn } from "./cn";

export function ToggleSwitch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 py-1 text-left cursor-pointer disabled:opacity-50"
    >
      {label && <span className="text-sm text-[#F8FAFC]">{label}</span>}
      <span
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
          checked
            ? "bg-[#34D399]/25 border-[#34D399]/50"
            : "bg-[#1B2130] border-white/[0.12]"
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 transform rounded-full transition-transform",
            checked ? "translate-x-6 bg-[#34D399]" : "translate-x-1 bg-[#64748B]"
          )}
        />
      </span>
    </button>
  );
}
