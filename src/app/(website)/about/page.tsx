import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CircleCheck, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { CtaBanner } from "@/components/shared/cta-banner";
import { WhyChoose } from "@/components/home/why-choose";
import { getPageContent, getServices, getSiteSettings } from "@/lib/data/public";
import { safeImage, telHref } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPageContent("about");
  return {
    title: c.seoTitle,
    description: c.seoDescription,
    alternates: { canonical: "/about" },
    openGraph: { title: c.seoTitle, description: c.seoDescription, url: "/about", images: [c.heroImage] },
  };
}

const TIMELINE = [
  { year: "1988", title: "Started in log home construction", text: "Began working in log home construction and learning the craft hands-on." },
  { year: "1988 – 2016", title: "28 years with one company", text: "Worked with the same log home company in Massachusetts, building and caring for log homes." },
  { year: "After 2016", title: "A new chapter in Maine", text: "Moved to Maine and established an independent, owner-operated business." },
  { year: "Today", title: "Serving Maine homeowners", text: "Providing log home construction, repair, maintenance, and seasonal snow plowing." },
];

const VALUES = ["Honest, direct communication", "Hands-on work by the owner", "Respect for your home and property", "Your ideas, built the right way"];

export default async function AboutPage() {
  const [c, home, settings, services] = await Promise.all([
    getPageContent("about"),
    getPageContent("home"),
    getSiteSettings(),
    getServices(),
  ]);

  return (
    <>
      <PageHero title={c.heroTitle} text={c.heroText} image={c.heroImage} crumb="About Us" path="/about" label="About MJC" />

      {/* Owner introduction */}
      <section aria-labelledby="intro-heading" className="texture-ivory overflow-x-clip py-20 lg:py-28">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative">
            <div className="relative aspect-[4/3.2] overflow-hidden rounded-[10px] shadow-warm-lg">
              <Image src={safeImage(c.introImage, "/images/about/maxime-at-work.webp")} alt="Maxime Chausse fitting a replacement log into a log wall" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
            <div className="absolute -right-3 -bottom-8 rounded-[10px] bg-charcoal px-7 py-6 text-white shadow-warm-lg sm:-right-8">
              <p className="font-serif text-4xl font-bold text-hemi">1988</p>
              <p className="mt-1 text-sm font-semibold tracking-wide text-white/80">Experience since</p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <SectionHeading label="Owner Introduction" title={c.introTitle} align="left" id="intro-heading" />
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink/80">
              {c.introText.split(/\n\s*\n/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact#quote-form" className="btn btn-primary">
                Request a Quote <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
              </Link>
              <a href={telHref(settings.phone)} className="btn btn-outline-dark">
                <Phone className="h-4 w-4" aria-hidden="true" /> {settings.phone}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Timeline */}
      <section aria-labelledby="timeline-heading" className="texture-dark py-20 lg:py-28">
        <div className="container-site">
          <Reveal>
            <SectionHeading label="Experience Timeline" title="More Than Three Decades of Log Home Work" tone="dark" id="timeline-heading" />
          </Reveal>
          <ol className="relative mx-auto mt-16 max-w-4xl">
            <span className="absolute top-2 bottom-2 left-[19px] w-px bg-gradient-to-b from-hemi via-hemi/50 to-transparent md:left-1/2" aria-hidden="true" />
            {TIMELINE.map((t, i) => (
              <Reveal as="li" key={t.year} delay={i * 0.08} className={`relative mb-12 pl-14 last:mb-0 md:w-1/2 md:pl-0 ${i % 2 ? "md:ml-auto md:pl-14" : "md:pr-14 md:text-right"}`}>
                <span className={`absolute top-1 left-2.5 h-5 w-5 rounded-full border-4 border-charcoal-2 bg-hemi ring-2 ring-hemi/40 ${i % 2 ? "md:-left-2.5" : "md:right-[-10px] md:left-auto"}`} aria-hidden="true" />
                <p className="font-serif text-2xl font-bold text-hemi">{t.year}</p>
                <h3 className="mt-2 text-xl font-bold text-warm-white">{t.title}</h3>
                <p className="mt-2 leading-relaxed text-white/70">{t.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Philosophy */}
      <section aria-labelledby="philosophy-heading" className="bg-warm-white py-20 lg:py-28">
        <div className="container-site grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <Reveal>
            <SectionHeading label="Craftsmanship Philosophy" title={c.philosophyTitle} align="left" id="philosophy-heading" />
            <p className="mt-6 text-lg leading-relaxed text-ink/80">{c.philosophyText}</p>
            <blockquote className="mt-8 border-l-4 border-hemi pl-6 font-serif text-xl leading-relaxed text-ink italic sm:text-2xl">
              &ldquo;I am a small company that treats every job like it is my own home. I will take your ideas and designs and make them become a reality.&rdquo;
              <footer className="mt-3 font-sans text-base font-bold text-warm-gray not-italic">Maxime Chausse, Owner</footer>
            </blockquote>
          </Reveal>
          <Reveal delay={0.1}>
            <ul className="grid gap-4 sm:grid-cols-2">
              {VALUES.map((v) => (
                <li key={v} className="flex items-start gap-3 rounded-[10px] border border-beige bg-white p-5 font-semibold shadow-warm">
                  <CircleCheck className="mt-0.5 h-6 w-6 shrink-0 text-hemi" strokeWidth={1.75} aria-hidden="true" />
                  {v}
                </li>
              ))}
            </ul>
            <div className="relative mt-4 aspect-[16/9] overflow-hidden rounded-[10px]">
              <Image src="/images/projects/lodge-restoration.webp" alt="Log lodge restoration project by MJC" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Family */}
      <section aria-labelledby="family-heading" className="texture-dark py-20 text-warm-white lg:py-28">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] shadow-warm">
              <Image src="/images/about/maxime-allison.webp" alt="Maxime and Allison with their two dogs" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <SectionHeading label="The People Behind MJC" title="Meet Maxime & Allison" align="left" id="family-heading" tone="dark" />
            <p className="mt-6 text-lg leading-relaxed text-warm-white/85">
              MJC is a family-run business. While Maxime handles the craftsmanship, his wife Allison is a big part of what makes the
              company work. She keeps everything running smoothly, from looking after customers and setting up schedules to cutting
              wood on the job.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-warm-white/85">
              When you work with MJC, you work directly with the two of us, and our two dogs are never far behind.
            </p>
          </Reveal>
        </div>
      </section>

      <WhyChoose title={home.whyTitle} />

      {/* Services imagery */}
      <section aria-labelledby="about-services-heading" className="texture-ivory py-20 lg:py-24">
        <div className="container-site">
          <SectionHeading label="What I Do" title="Services I Provide" id="about-services-heading" />
          <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services#${s.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-[10px]">
                  <Image src={safeImage(s.image, "/images/about/log-home.webp")} alt={s.imageAlt} fill sizes="(min-width: 768px) 30vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <span className="absolute bottom-0 p-4 font-serif text-base font-semibold text-white sm:p-5 sm:text-xl">{s.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBanner title={home.ctaTitle} text={home.ctaText} image={home.ctaImage} phone={settings.phone} />
    </>
  );
}
