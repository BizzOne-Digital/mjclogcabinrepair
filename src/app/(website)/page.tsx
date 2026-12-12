import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { TrustBar } from "@/components/home/trust-bar";
import { ServicesGrid } from "@/components/home/services-grid";
import { AboutSplit } from "@/components/home/about-split";
import { WhyChoose } from "@/components/home/why-choose";
import { Gallery } from "@/components/home/gallery";
import { Process } from "@/components/home/process";
import { TestimonialCarousel } from "@/components/testimonials/testimonial-carousel";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { CtaBanner } from "@/components/shared/cta-banner";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { getFaqs, getGallery, getPageContent, getServices, getSiteSettings, getTestimonials } from "@/lib/data/public";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPageContent("home");
  return {
    title: { absolute: c.seoTitle + " | MJC Log Cabin Repair" },
    description: c.seoDescription,
    alternates: { canonical: "/" },
    openGraph: { title: c.seoTitle, description: c.seoDescription, url: "/" },
  };
}

export default async function HomePage() {
  const [c, settings, services, gallery, testimonials, faqs] = await Promise.all([
    getPageContent("home"),
    getSiteSettings(),
    getServices(),
    getGallery(),
    getTestimonials(),
    getFaqs(),
  ]);

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };

  return (
    <>
      <Hero
        eyebrow={c.heroEyebrow}
        title={c.heroTitle}
        highlight={c.heroHighlight}
        text={c.heroText}
        image={c.heroImage}
        imageMobile={c.heroImageMobile}
        phone={settings.phone}
      />
      <TrustBar />
      <ServicesGrid services={services} title={c.servicesTitle} text={c.servicesText} />
      <AboutSplit title={c.aboutTitle} text={c.aboutText} image={c.aboutImage} />
      <WhyChoose title={c.whyTitle} />

      {gallery.length > 0 && (
        <section aria-labelledby="gallery-heading" className="texture-ivory py-20 lg:py-28">
          <div className="container-site">
            <Reveal>
              <SectionHeading
                label="Gallery" id="gallery-heading"
                title={c.galleryTitle}
                text="A look at the kinds of log home construction, restoration, and seasonal care we provide."
              />
            </Reveal>
            <div className="mt-14">
              <Gallery items={gallery} />
            </div>
          </div>
        </section>
      )}

      <Process />

      {testimonials.length > 0 && (
        <section aria-labelledby="testimonials-heading" className="texture-ivory py-20 lg:py-28">
          <div className="container-site">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <SectionHeading label="Testimonials" id="testimonials-heading" title="What Our Clients Say" align="left" />
              <Link href="/testimonials" className="inline-flex items-center gap-2 font-bold text-hemi-text">
                All testimonials <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-12">
              <TestimonialCarousel items={testimonials} />
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="faq-heading" className="bg-warm-white py-20 lg:py-28">
        <div className="container-site grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <Reveal>
            <SectionHeading
              label="FAQ" id="faq-heading"
              title="Frequently Asked Questions"
              text="Straight answers about our services. Don't see your question? Give us a call."
              align="left"
            />
            <Link href="/contact" className="btn btn-outline-dark mt-8">
              Ask a Question <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={0.1}>
            <FaqAccordion items={faqs} />
          </Reveal>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      </section>

      <CtaBanner title={c.ctaTitle} text={c.ctaText} image={c.ctaImage} phone={settings.phone} />
    </>
  );
}
