"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { NAV_LINKS } from "@/config/site";
import { cn, telHref } from "@/lib/utils";
import { Logo } from "./logo";

type Props = { phone: string; email: string; area: string; logoUrl: string; name: string };

export function Header({ phone, email, area, logoUrl, name }: Props) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the drawer on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Scroll lock, Escape to close, focus management.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const toggle = toggleRef.current;
    drawerRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && drawerRef.current) {
        const items = drawerRef.current.querySelectorAll<HTMLElement>("a,button");
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      toggle?.focus();
    };
  }, [open]);

  const solid = scrolled || !isHome;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500",
        solid ? "bg-charcoal/95 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.6)] backdrop-blur-md" : "bg-transparent",
      )}
    >
      {/* Top information bar */}
      <div
        className={cn(
          "hidden border-b border-white/10 transition-[max-height,opacity] duration-500 md:block",
          scrolled ? "max-h-0 overflow-hidden opacity-0" : "max-h-12 opacity-100",
        )}
      >
        <div className="container-site flex h-10 items-center justify-between text-[0.8rem] text-white/80">
          <div className="flex items-center gap-7">
            <a href={`mailto:${email}`} className="flex items-center gap-2 transition-colors hover:text-hemi">
              <Mail className="h-4 w-4 text-hemi" aria-hidden="true" />
              {email}
            </a>
            <a href={telHref(phone)} className="flex items-center gap-2 transition-colors hover:text-hemi">
              <Phone className="h-4 w-4 text-hemi" aria-hidden="true" />
              {phone}
            </a>
          </div>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-hemi" aria-hidden="true" />
            {area}
          </p>
        </div>
      </div>

      <div className="container-site flex h-[88px] items-center justify-between gap-6 lg:h-[104px]">
        <Logo logoUrl={logoUrl} name={name} imageClassName="h-[72px] sm:h-[76px] lg:h-[88px]" />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-3">
            {NAV_LINKS.map((l) => {
              const active = isActive(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative block px-4 py-3 text-[0.95rem] font-semibold transition-colors",
                      active ? "text-hemi" : "text-white hover:text-hemi",
                    )}
                  >
                    {l.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-4 bottom-1.5 h-[2px] origin-left bg-hemi transition-transform duration-300",
                        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a href={telHref(phone)} className="btn btn-primary hidden !rounded-full !px-6 sm:inline-flex">
            <Phone className="h-4 w-4" aria-hidden="true" />
            {phone}
          </a>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 text-white lg:hidden"
          >
            {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <m.div
              key="backdrop"
              className="fixed inset-0 top-[88px] z-40 bg-black/60 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <m.div
              key="drawer"
              id="mobile-nav"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              className="fixed top-[88px] right-0 bottom-0 z-50 flex w-full max-w-sm flex-col overflow-y-auto bg-charcoal px-6 pt-6 pb-28 lg:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <nav aria-label="Mobile">
                <ul className="flex flex-col">
                  {NAV_LINKS.map((l, i) => (
                    <m.li
                      key={l.href}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 * i + 0.1 }}
                    >
                      <Link
                        href={l.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActive(l.href) ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between border-b border-white/10 py-4 font-serif text-2xl",
                          isActive(l.href) ? "text-hemi" : "text-white",
                        )}
                      >
                        {l.label}
                      </Link>
                    </m.li>
                  ))}
                </ul>
              </nav>
              <div className="mt-8 flex flex-col gap-3">
                <Link href="/contact#quote-form" onClick={() => setOpen(false)} className="btn btn-primary">
                  Request a Quote
                </Link>
                <a href={telHref(phone)} className="btn btn-outline-light">
                  <Phone className="h-4 w-4" aria-hidden="true" /> {phone}
                </a>
                <a href={`mailto:${email}`} className="mt-2 flex items-center gap-2 text-sm text-white/75">
                  <Mail className="h-4 w-4 text-hemi" aria-hidden="true" /> {email}
                </a>
                <p className="flex items-center gap-2 text-sm text-white/75">
                  <MapPin className="h-4 w-4 text-hemi" aria-hidden="true" /> {area}
                </p>
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
