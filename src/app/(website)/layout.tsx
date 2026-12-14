import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { MotionProvider } from "@/components/shared/motion-provider";
import { getServices, getSiteSettings } from "@/lib/data/public";
import { SITE } from "@/config/site";
import { cn, siteUrl, telHref } from "@/lib/utils";

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSiteSettings(), getServices()]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    "@id": siteUrl("/#business"),
    name: settings.businessName,
    url: siteUrl(),
    email: settings.email,
    telephone: telHref(settings.phone).replace("tel:", ""),
    image: siteUrl("/images/hero/hero-desktop.webp"),
    founder: { "@type": "Person", name: SITE.owner },
    areaServed: { "@type": "State", name: "Maine", containedInPlace: { "@type": "Country", name: "United States" } },
    address: { "@type": "PostalAddress", addressLocality: "Hudson", addressRegion: "ME", addressCountry: "US" },
    sameAs: [SITE.googleProfileUrl],
    description: settings.footerText,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Log home services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.summary, url: siteUrl(`/services#${s.slug}`) },
      })),
    },
  };

  return (
    <MotionProvider>
      <a
        href="#main"
        className="sr-only z-[100] rounded-md bg-hemi px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header
        phone={settings.phone}
        email={settings.email}
        area={SITE.serviceAreaShort}
        logoUrl={settings.logoUrl}
        name={settings.businessName}
      />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <div className={cn(settings.showMobileActionBar && "pb-[76px] md:pb-0", "bg-charcoal")}>
        <Footer settings={settings} services={services} />
      </div>
      {settings.showMobileActionBar && <MobileActionBar phone={settings.phone} />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </MotionProvider>
  );
}
