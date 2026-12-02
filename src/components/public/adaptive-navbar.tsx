"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { cn } from "@/components/ui/cn";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills" },
  { label: "Projects", href: "/#projects" },
  { label: "Certificates", href: "/#certificates" },
  { label: "Contact", href: "/#contact", highlight: true },
];

export function AdaptiveNavbar({
  brandName,
  alwaysGlass = false,
  activeSection,
}: {
  brandName: string;
  alwaysGlass?: boolean;
  activeSection?: string;
}) {
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isGlass = alwaysGlass || scrolled;

  return (
    <header className="fixed inset-x-0 top-0 z-40 transition-all duration-300 pointer-events-none">
      <div
        className={cn(
          "mx-auto transition-all duration-300 pointer-events-auto",
          isGlass ? "max-w-4xl px-4 pt-4" : "max-w-[1220px] px-5 sm:px-8 pt-5"
        )}
      >
        <nav
          aria-label="Primary Navigation"
          className={cn(
            "flex items-center justify-between transition-all duration-300",
            isGlass
              ? "liquid-glass rounded-full px-6 py-3"
              : "rounded-full px-2 py-2 border border-transparent bg-transparent"
          )}
        >
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-[#F8FAFC] hover:opacity-90"
          >
            {brandName}
            <span className="text-[#38BDF8]">.</span>
          </Link>

          {/* Desktop & Tablet links */}
          <div className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const isActive =
                activeSection &&
                item.label.toLowerCase() === activeSection.toLowerCase();
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "text-[13px] font-medium transition-colors",
                    item.highlight
                      ? "text-[#38BDF8] hover:text-[#7DD3FC]"
                      : isActive
                      ? "text-[#F8FAFC] font-semibold"
                      : "text-[#94A3B8] hover:text-[#F8FAFC]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.05] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#F8FAFC] cursor-pointer"
          >
            {mobileOpen ? (
              <>
                <X className="h-3.5 w-3.5" />
                CLOSE
              </>
            ) : (
              <>
                <Menu className="h-3.5 w-3.5" />
                MENU
              </>
            )}
          </button>
        </nav>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="mt-2 rounded-[16px] liquid-glass p-4 md:hidden">
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-[10px] px-3.5 py-2.5 text-sm font-medium transition-colors",
                    item.highlight
                      ? "bg-[#38BDF8]/15 text-[#38BDF8]"
                      : "text-[#F8FAFC] hover:bg-white/[0.06]"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
