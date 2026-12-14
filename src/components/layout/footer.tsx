import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { NAV_LINKS, SITE, type ServiceData, type SiteSettingsData } from "@/config/site";
import { telHref } from "@/lib/utils";
import { Logo } from "./logo";
import { BackToTop } from "./back-to-top";
import { PrivacyDialog } from "./privacy-dialog";
import { CopyrightYear } from "./copyright-year";

function Social({ settings }: { settings: SiteSettingsData }) {
  const links = [
    { href: settings.facebookUrl, label: "Facebook", path: "M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8Z" },
    { href: settings.instagramUrl, label: "Instagram", path: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01" },
    { href: settings.youtubeUrl, label: "YouTube", path: "M22 12s0-3.5-.5-5a2.6 2.6 0 0 0-1.8-1.8C18 4.7 12 4.7 12 4.7s-6 0-7.7.5A2.6 2.6 0 0 0 2.5 7C2 8.5 2 12 2 12s0 3.5.5 5a2.6 2.6 0 0 0 1.8 1.8c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.6 2.6 0 0 0 1.8-1.8c.5-1.5.5-5 .5-5ZM10 15V9l5 3-5 3Z" },
  ].filter((l) => /^https:\/\//.test(l.href));
  if (!links.length) return null;
  return (
    <ul className="mt-6 flex gap-3">
      {links.map((l) => (
        <li key={l.label}>
          <a
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={l.label}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-hemi hover:text-hemi"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d={l.path} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Footer({ settings, services }: { settings: SiteSettingsData; services: ServiceData[] }) {
  return (
    <footer className="texture-dark relative text-white/75">
      <div className="h-1 bg-gradient-to-r from-transparent via-hemi to-transparent opacity-70" aria-hidden="true" />
      <div className="container-site grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1.1fr] lg:py-20">
        <div>
          <Logo logoUrl={settings.logoUrl} name={settings.businessName} />
          <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed">{settings.footerText}</p>
          <Social settings={settings} />
        </div>

        <nav aria-label="Quick links">
          <h2 className="font-sans text-sm font-bold tracking-[0.18em] text-white uppercase">Quick Links</h2>
          <ul className="mt-6 space-y-3">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-hemi">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Our services">
          <h2 className="font-sans text-sm font-bold tracking-[0.18em] text-white uppercase">Our Services</h2>
          <ul className="mt-6 space-y-3">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services#${s.slug}`} className="transition-colors hover:text-hemi">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-sm font-bold tracking-[0.18em] text-white uppercase">Contact Us</h2>
          <ul className="mt-6 space-y-4">
            <li>
              <a href={telHref(settings.phone)} className="flex items-center gap-3 transition-colors hover:text-hemi">
                <Phone className="h-4 w-4 shrink-0 text-hemi" aria-hidden="true" /> {settings.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-3 break-all transition-colors hover:text-hemi">
                <Mail className="h-4 w-4 shrink-0 text-hemi" aria-hidden="true" /> {settings.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="h-4 w-4 shrink-0 text-hemi" aria-hidden="true" /> {settings.serviceArea}
            </li>
          </ul>
          <Link href="/contact#quote-form" className="btn btn-primary mt-7">
            Request a Quote <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-site flex flex-col items-center justify-between gap-4 py-6 text-sm sm:flex-row">
          <p>
            &copy; <CopyrightYear /> {settings.businessName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href={SITE.googleProfileUrl} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-hemi">Google Reviews</a>
            <PrivacyDialog email={settings.email} />
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}
