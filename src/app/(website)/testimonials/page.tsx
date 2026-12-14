import { SITE } from "@/config/site";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageSquareQuote, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { SectionHeading } from "@/components/shared/section-heading";
import { CtaBanner } from "@/components/shared/cta-banner";
import { TestimonialList } from "@/components/testimonials/testimonial-list";
import { getPageContent, getSiteSettings, getTestimonials } from "@/lib/data/public";
import { telHref } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPageContent("testimonials");
  return {
    title: c.seoTitle,
    description: c.seoDescription,
    alternates: { canonical: "/testimonials" },
    openGraph: { title: c.seoTitle, description: c.seoDescription, url: "/testimonials", images: [c.heroImage] },
  };
}

export default async function TestimonialsPage() {
  const [c, home, settings, testimonials] = await Promise.all([
    getPageContent("testimonials"),
    getPageContent("home"),
    getSiteSettings(),
    getTestimonials(),
  ]);

  return (
    <>
      <PageHero title={c.heroTitle} text={c.heroText} image={c.heroImage} crumb="Testimonials" path="/testimonials" label="Client Feedback" />
      <section aria-labelledby="reviews-heading" className="texture-ivory py-20 lg:py-28">
        <div className="container-site">
          <SectionHeading label="Testimonials" title="Feedback From Homeowners" text={c.introText} id="reviews-heading" />
          <div className="mt-14">
            {testimonials.length > 0 ? (
              <TestimonialList items={testimonials} />
            ) : (
              <div className="mx-auto max-w-2xl rounded-[10px] border border-beige bg-white p-10 text-center shadow-warm sm:p-14">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-hemi/10">
                  <MessageSquareQuote className="h-8 w-8 text-hemi" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <h3 className="mt-6 text-2xl font-bold">Client reviews are on the way</h3>
                <p className="mt-4 leading-relaxed text-warm-gray">
                  We only publish genuine feedback from real customers, and we&apos;re gathering it now. In the meantime, we&apos;re
                  happy to talk through your project and answer any questions directly.
                </p>
                <a href={SITE.googleProfileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline-dark mt-6">Read Our Google Reviews</a>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link href="/contact#quote-form" className="btn btn-primary">
                    Request a Quote <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
                  </Link>
                  <a href={telHref(settings.phone)} className="btn btn-outline-dark">
                    <Phone className="h-4 w-4" aria-hidden="true" /> {settings.phone}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      <CtaBanner title={home.ctaTitle} text={home.ctaText} image={home.ctaImage} phone={settings.phone} />
    </>
  );
}
