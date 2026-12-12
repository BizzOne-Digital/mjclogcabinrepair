"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ExternalLink,
  FileText,
  HelpCircle,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Wrench,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/inquiries", label: "Quote Requests", icon: Inbox },
  { href: "/admin/pages", label: "Page Content", icon: FileText },
  { href: "/admin/services", label: "Services", icon: Wrench },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function NavList({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <ul className="space-y-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              title={collapsed ? label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-hemi/15 text-hemi" : "text-zinc-300 hover:bg-white/5 hover:text-white",
                collapsed && "justify-center px-0",
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {!collapsed && label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function LogoutButton({ collapsed }: { collapsed?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/auth/logout", { method: "POST" });
        router.replace("/admin/login");
        router.refresh();
      }}
      className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white", collapsed && "justify-center px-0")}
      title={collapsed ? "Log out" : undefined}
    >
      <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
      {!collapsed && (busy ? "Logging out..." : "Log out")}
    </button>
  );
}

export function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const brand = (
    <span className="flex items-center gap-2 font-serif text-lg font-bold text-white">
      <span className="text-hemi">MJC</span>
      <span className="text-sm font-sans font-semibold tracking-wide text-zinc-400">Admin</span>
    </span>
  );
  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between bg-charcoal px-4 lg:hidden">
        {brand}
        <button type="button" onClick={() => setMobile(true)} aria-label="Open admin menu" aria-expanded={mobile} className="rounded-md p-2 text-white">
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      {mobile && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobile(false)} aria-hidden="true" />
          <nav className="absolute inset-y-0 left-0 flex w-72 flex-col bg-charcoal p-4">
            <div className="mb-6 flex items-center justify-between">
              {brand}
              <button type="button" onClick={() => setMobile(false)} aria-label="Close admin menu" className="rounded-md p-2 text-white">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <NavList onNavigate={() => setMobile(false)} />
            <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
              <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-300 hover:text-white">
                <ExternalLink className="h-[18px] w-[18px]" aria-hidden="true" /> View website
              </Link>
              <LogoutButton />
            </div>
          </nav>
        </div>
      )}
      {/* Desktop sidebar */}
      <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col bg-charcoal p-3 transition-[width] duration-300 lg:flex", collapsed ? "w-[72px]" : "w-64")}>
        <div className={cn("mb-6 flex h-12 items-center px-2", collapsed ? "justify-center" : "justify-between")}>
          {!collapsed && brand}
          <button type="button" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="rounded-md p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white">
            {collapsed ? <PanelLeftOpen className="h-5 w-5" aria-hidden="true" /> : <PanelLeftClose className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
        <nav aria-label="Admin" className="flex-1 overflow-y-auto">
          <NavList collapsed={collapsed} />
        </nav>
        <div className="space-y-1 border-t border-white/10 pt-3">
          <Link href="/" target="_blank" title={collapsed ? "View website" : undefined} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-300 hover:bg-white/5 hover:text-white", collapsed && "justify-center px-0")}>
            <ExternalLink className="h-[18px] w-[18px]" aria-hidden="true" /> {!collapsed && "View website"}
          </Link>
          <LogoutButton collapsed={collapsed} />
        </div>
      </aside>
    </>
  );
}
