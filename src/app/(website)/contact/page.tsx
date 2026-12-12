import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { QuoteForm } from "@/components/contact/quote-form";
import { getPageContent, getSiteSettings } from "@/lib/data/public";
import { telHref } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPageContent("contact");
  return {
    title: c.seoTitle,
    description: c.seoDescription,
    alternates: { canonical: "/contact" },
    openGraph: { title: c.seoTitle, description: c.seoDescription, url: "/contact", images: [c.heroImage] },
  };
}

function FormSkeleton() {
  return (
    <div className="grid animate-pulse gap-5 sm:grid-cols-2" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i}>
          <div className="mb-2 h-4 w-32 rounded bg-beige" />
          <div className="h-[50px] rounded-lg bg-beige/70" />
        </div>
      ))}
      <div className="h-40 rounded-lg bg-beige/70 sm:col-span-2" />
    </div>
  );
}

export default async function ContactPage() {
  const [c, settings] = await Promise.all([getPageContent("contact"), getSiteSettings()]);
  const items = [
    { icon: Phone, label: "Call", value: settings.phone, href: telHref(settings.phone) },
    { icon: Mail, label: "Email", value: settings.email, href: `mailto:${settings.email}` },
    { icon: MapPin, label: "Service Location", value: settings.serviceArea },
  ];

  return (
    <>
      <PageHero title={c.heroTitle} text={c.heroText} image={c.heroImage} crumb="Contact" path="/contact" label="Get in Touch" />
      <section className="texture-ivory py-20 lg:py-28" aria-label="Contact details and quote request form">
        <div className="container-site grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14">
          <aside className="texture-dark h-fit rounded-[10px] p-8 text-white shadow-warm-lg sm:p-10 lg:sticky lg:top-32">
            <p className="eyebrow text-hemi">
              <span className="accent-line" aria-hidden="true" /> Contact Information
            </p>
            <h2 className="mt-4 text-3xl font-bold text-warm-white">Talk Directly With the Owner</h2>
            <p className="mt-4 leading-relaxed text-white/70">
              Every quote is personalized. Reach out by phone or email, or send your project details using the form.
            </p>
            <ul className="mt-8 space-y-6">
              {items.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-hemi/15">
                    <Icon className="h-5 w-5 text-hemi" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-white/60">{label}</p>
                    {href ? (
                      <a href={href} className="font-bold break-all text-white transition-colors hover:text-hemi">
                        {value}
                      </a>
                    ) : (
                      <p className="font-bold text-white">{value}</p>
                    )}
                  </div>
                </li>
              ))}
              <li className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-hemi/15">
                  <Clock3 className="h-5 w-5 text-hemi" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm text-white/60">Response</p>
                  <p className="font-bold text-white">Personal reply from the owner</p>
                </div>
              </li>
            </ul>
          </aside>

          <div id="quote-form" className="rounded-[10px] border border-beige bg-white p-6 shadow-warm sm:p-10">
            <p className="eyebrow text-hemi-text">
              <span className="accent-line" aria-hidden="true" /> Request a Quote
            </p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">Tell Us About Your Project</h2>
            <p className="mt-3 mb-9 text-warm-gray">Share a few details and I&apos;ll follow up to discuss the work and personalized pricing.</p>
            <Suspense fallback={<FormSkeleton />}>
              <QuoteForm />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
