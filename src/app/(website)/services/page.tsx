import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CircleCheck, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { CtaBanner } from "@/components/shared/cta-banner";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { ServiceIcon } from "@/components/shared/icons";
import { getFaqs, getPageContent, getServices, getSiteSettings } from "@/lib/data/public";
import { cn, safeImage, telHref } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPageContent("services");
  return {
    title: c.seoTitle,
    description: c.seoDescription,
    alternates: { canonical: "/services" },
    openGraph: { title: c.seoTitle, description: c.seoDescription, url: "/services", images: [c.heroImage] },
  };
}

export default async function ServicesPage() {
  const [c, home, settings, services, faqs] = await Promise.all([
    getPageContent("services"),
    getPageContent("home"),
    getSiteSettings(),
    getServices(),
    getFaqs(),
  ]);
  const serviceFaqs = faqs.filter((f) => f.category === "services");

  return (
    <>
      <PageHero title={c.heroTitle} text={c.heroText} image={c.heroImage} crumb="Services" path="/services" label="What We Do" />

      {/* Jump navigation */}
      <nav aria-label="Services on this page" className="sticky top-[88px] z-30 border-b border-beige bg-warm-white/95 backdrop-blur lg:top-[104px]">
        <ul className="container-site flex gap-2 overflow-x-auto py-3 [scrollbar-width:none]">
          {services.map((s) => (
            <li key={s.slug} className="shrink-0">
              <a href={`#${s.slug}`} className="inline-flex items-center gap-2 rounded-full border border-beige bg-white px-4 py-2 text-sm font-semibold transition-colors hover:border-hemi hover:text-hemi-text">
                <ServiceIcon name={s.icon} className="h-4 w-4 text-hemi" />
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="texture-ivory">
        {services.map((s, i) => {
          const flip = i % 2 === 1;
          return (
            <section key={s.slug} id={s.slug} aria-labelledby={`${s.slug}-title`} className={cn("py-16 lg:py-24", i > 0 && "border-t border-beige")}>
              <div className="container-site grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
                <Reveal className={cn("relative", flip && "lg:order-2")}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] shadow-warm-lg">
                    <Image src={safeImage(s.image, "/images/about/log-home.webp")} alt={s.imageAlt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
                  </div>
                  <span className={cn("absolute -bottom-6 flex h-16 w-16 items-center justify-center rounded-[10px] bg-hemi text-white shadow-lg", flip ? "right-6" : "left-6")}>
                    <ServiceIcon name={s.icon} className="h-8 w-8" />
                  </span>
                </Reveal>
                <Reveal delay={0.1}>
                  <p className="eyebrow text-hemi-text">
                    <span className="accent-line" aria-hidden="true" /> Service {String(i + 1).padStart(2, "0")}
                  </p>
                  <h2 id={`${s.slug}-title`} className="mt-4 text-3xl leading-tight font-bold sm:text-4xl">{s.title}</h2>
                  <p className="mt-5 text-lg leading-relaxed text-ink/80">{s.description || s.summary}</p>
                  {s.bullets.length > 0 && (
                    <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                      {s.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-3 font-semibold">
                          <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-hemi" strokeWidth={2} aria-hidden="true" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                    <Link href={`/contact?service=${encodeURIComponent(s.slug)}#quote-form`} className="btn btn-primary">
                      Request a Quote <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
                    </Link>
                    <a href={telHref(settings.phone)} className="btn btn-outline-dark">
                      <Phone className="h-4 w-4" aria-hidden="true" /> Call Now
                    </a>
                  </div>
                </Reveal>
              </div>
            </section>
          );
        })}
      </div>

      {serviceFaqs.length > 0 && (
        <section aria-labelledby="services-faq-heading" className="bg-warm-white py-20 lg:py-24">
          <div className="container-site max-w-4xl">
            <SectionHeading label="Service FAQ" title="Questions About Our Services" id="services-faq-heading" />
            <div className="mt-12">
              <FaqAccordion items={serviceFaqs} />
            </div>
          </div>
        </section>
      )}

      <CtaBanner title={home.ctaTitle} text={home.ctaText} image={home.ctaImage} phone={settings.phone} />
    </>
  );
}
