"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  FolderKanban,
  Milestone,
  Cpu,
  Award,
  Inbox,
  UserCircle2,
  Settings,
  Search,
  ExternalLink,
  Plus,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { AccentPill } from "@/components/ui/accent-pill";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";

export type AdminShellCounts = {
  projects: number;
  milestones: number;
  skills: number;
  certificates: number;
  unreadInquiries: number;
};

export type CommandItem = {
  id: string;
  label: string;
  hint: string;
  href: string;
};

export function AdminShell({
  brandName,
  ownerName,
  ownerInitials,
  avatarUrl,
  counts,
  commandItems,
  children,
}: {
  brandName: string;
  ownerName: string;
  ownerInitials: string;
  avatarUrl?: string | null;
  counts: AdminShellCounts;
  commandItems: CommandItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const contentNav = React.useMemo(
    () => [
      {
        label: "Overview",
        href: "/admin",
        icon: LayoutDashboard,
        exact: true,
      },
      {
        label: "Projects & Case Studies",
        href: "/admin/projects",
        icon: FolderKanban,
        badge: counts.projects,
      },
      {
        label: "About & Journey",
        href: "/admin/journey",
        icon: Milestone,
        badge: counts.milestones,
      },
      {
        label: "Skills & Stack",
        href: "/admin/skills",
        icon: Cpu,
        badge: counts.skills,
      },
      {
        label: "Certificates",
        href: "/admin/certificates",
        icon: Award,
        badge: counts.certificates,
      },
    ],
    [counts.projects, counts.milestones, counts.skills, counts.certificates]
  );

  const systemNav = React.useMemo(
    () => [
      {
        label: "Inquiries",
        href: "/admin/inquiries",
        icon: Inbox,
        coralBadge: counts.unreadInquiries,
      },
      {
        label: "Profile & CV PDF",
        href: "/admin/profile",
        icon: UserCircle2,
      },
      {
        label: "Site & Deployments",
        href: "/admin/settings",
        icon: Settings,
      },
    ],
    [counts.unreadInquiries]
  );

  const isNavActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const filteredCommands = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const base: CommandItem[] = [
      ...contentNav.map((n) => ({
        id: `nav-${n.href}`,
        label: n.label,
        hint: "Navigate",
        href: n.href,
      })),
      ...systemNav.map((n) => ({
        id: `nav-${n.href}`,
        label: n.label,
        hint: "System",
        href: n.href,
      })),
      {
        id: "new-proj",
        label: "+ Create New Portfolio Project",
        hint: "Action",
        href: "/admin/projects/new",
      },
      ...commandItems,
    ];
    if (!q) return base.slice(0, 10);
    return base.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
  }, [query, commandItems, contentNav, systemNav]);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F8FAFC] lg:flex">
      {/* Desktop Fixed Sidebar (1440px spec: 248px) */}
      <aside className="hidden lg:flex lg:w-[248px] lg:shrink-0 lg:flex-col lg:justify-between border-r border-white/[0.08] bg-[#131722] p-4 sticky top-0 h-screen">
        <div className="space-y-6 overflow-y-auto pr-1">
          {/* Brand Row */}
          <div className="flex items-center justify-between px-2 pt-1">
            <Link href="/admin" className="text-base font-bold text-[#F8FAFC]">
              {brandName}
              <span className="text-[#38BDF8]">.</span>
            </Link>
            <AccentPill tone="SKY">CMS</AccentPill>
          </div>

          {/* Portfolio Content Group */}
          <div>
            <div className="px-2.5 pb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">
              PORTFOLIO CONTENT
            </div>
            <nav className="space-y-1">
              {contentNav.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between rounded-[10px] px-2.5 py-2 text-[13px] transition-colors",
                      active
                        ? "bg-[#38BDF8]/[0.12] border border-[#38BDF8]/30 text-[#F8FAFC] font-medium"
                        : "text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F8FAFC]"
                    )}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-[#38BDF8]" : "text-[#64748B]"
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="font-mono text-[11px] text-[#64748B]">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* System & Inbox Group */}
          <div>
            <div className="px-2.5 pb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">
              SYSTEM & INBOX
            </div>
            <nav className="space-y-1">
              {systemNav.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between rounded-[10px] px-2.5 py-2 text-[13px] transition-colors",
                      active
                        ? "bg-[#38BDF8]/[0.12] border border-[#38BDF8]/30 text-[#F8FAFC] font-medium"
                        : "text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F8FAFC]"
                    )}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-[#38BDF8]" : "text-[#64748B]"
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.coralBadge !== undefined && item.coralBadge > 0 && (
                      <span className="rounded-full bg-[#FB7185]/20 border border-[#FB7185]/40 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FB7185]">
                        {item.coralBadge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* User Footer */}
        <div className="rounded-[12px] border border-white/[0.08] bg-[#0B0E14]/80 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#38BDF8]/40 bg-[#1B2130] text-xs font-bold text-[#F8FAFC]">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt={ownerName}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  ownerInitials
                )}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-[#F8FAFC]">
                  {ownerName.split(" ").slice(0, 2).join(" ")}
                </div>
                <div className="flex items-center gap-1 font-mono text-[10px] text-[#34D399]">
                  <span>●</span>
                  <span className="truncate">{brandName} live</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              title="Sign Out"
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-white/[0.06] hover:text-[#FB7185] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0">
        {/* Tablet (768px) & Mobile (390px) Liquid Glass Top Bar */}
        <div className="sticky top-0 z-30 px-4 pt-3 lg:hidden">
          <div className="liquid-glass flex items-center justify-between rounded-full px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Link href="/admin" className="text-sm font-bold text-[#F8FAFC]">
                {brandName}
                <span className="text-[#38BDF8]">.</span>
              </Link>
              <AccentPill tone="SKY">CMS</AccentPill>
            </div>

            {/* Tablet inline links */}
            <div className="hidden md:flex items-center gap-4 text-xs text-[#94A3B8]">
              <Link href="/admin" className="hover:text-[#F8FAFC]">
                Overview
              </Link>
              <Link href="/admin/projects" className="hover:text-[#F8FAFC]">
                Projects
              </Link>
              <Link href="/admin/journey" className="hover:text-[#F8FAFC]">
                Journey
              </Link>
              <Link href="/admin/inquiries" className="hover:text-[#F8FAFC]">
                Inbox ({counts.unreadInquiries})
              </Link>
              <Link href="/admin/projects/new">
                <Button variant="primary" size="sm">
                  + New
                </Button>
              </Link>
            </div>

            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-[#F8FAFC] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              MENU
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="mt-2 rounded-[16px] liquid-glass p-4 md:hidden space-y-2">
              {[...contentNav, ...systemNav].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-[10px] px-3 py-2 text-sm",
                    isNavActive(item.href, "exact" in item ? item.exact : false)
                      ? "bg-[#38BDF8]/20 text-[#38BDF8] font-medium"
                      : "text-[#F8FAFC]"
                  )}
                >
                  <span>{item.label}</span>
                </Link>
              ))}
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/admin/login" })}
                className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-sm text-[#FB7185]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Desktop Global Utility Bar */}
        <div className="hidden lg:flex items-center justify-between border-b border-white/[0.08] bg-[#0B0E14]/80 px-8 py-4 backdrop-blur-md sticky top-0 z-20">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="flex w-72 items-center justify-between rounded-full border border-white/[0.1] bg-[#131722] px-4 py-2 text-xs text-[#94A3B8] hover:border-white/[0.2] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-[#64748B]" />
              Search content...
            </span>
            <kbd className="rounded bg-[#1B2130] px-1.5 py-0.5 font-mono text-[10px] text-[#94A3B8]">
              ⌘K
            </kbd>
          </button>

          <div className="flex items-center gap-2.5">
            <Link href="/" target="_blank">
              <Button variant="glass" size="sm">
                Live Site
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href="/admin/projects/new">
              <Button variant="primary" size="sm">
                <Plus className="h-3.5 w-3.5" />
                New Project
              </Button>
            </Link>
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </div>

      {/* ⌘K Command Palette */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#06080C]/80 pt-24 px-4 backdrop-blur-sm"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-[16px] border border-white/[0.14] bg-[#131722] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-4 py-3">
              <Search className="h-4 w-4 text-[#38BDF8]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to projects, skills, certificates, or settings..."
                className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none"
              />
              <kbd className="rounded bg-[#1B2130] px-1.5 py-0.5 font-mono text-[10px] text-[#64748B]">
                ESC
              </kbd>
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {filteredCommands.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#64748B]">
                  No matching workspace items.
                </div>
              ) : (
                filteredCommands.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCmdOpen(false);
                      setQuery("");
                      router.push(item.href);
                    }}
                    className="flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-left text-xs text-[#F8FAFC] hover:bg-white/[0.06] cursor-pointer"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[10px] text-[#64748B]">
                      {item.hint}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
