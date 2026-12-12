import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ServiceData } from "@/config/site";
import { SectionHeading } from "@/components/shared/section-heading";
import { ServiceIcon } from "@/components/shared/icons";
import { Reveal } from "@/components/shared/reveal";
import { safeImage } from "@/lib/utils";

export function ServicesGrid({ services, title, text }: { services: ServiceData[]; title: string; text: string }) {
  return (
    <section aria-labelledby="services-heading" className="texture-ivory py-20 lg:py-28">
      <div className="container-site">
        <Reveal>
          <SectionHeading label="Our Services" id="services-heading" title={title} text={text} />
        </Reveal>
        <ul className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {services.map((s, i) => (
            <Reveal as="li" key={s.slug} delay={(i % 3) * 0.08} className="h-full">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-[10px] bg-white shadow-warm transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-warm-lg">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={safeImage(s.image, "/images/about/log-home.webp")}
                    alt={s.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                    className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.07]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" aria-hidden="true" />
                </div>
                <div className="relative flex flex-1 flex-col px-7 pt-10 pb-7">
                  <span className="absolute -top-7 left-7 flex h-14 w-14 items-center justify-center rounded-lg bg-hemi text-white shadow-lg transition-transform duration-500 group-hover:-rotate-6">
                    <ServiceIcon name={s.icon} className="h-7 w-7" />
                  </span>
                  <h3 className="text-[1.4rem] leading-snug font-bold">{s.title}</h3>
                  <p className="mt-3 flex-1 leading-relaxed text-warm-gray">{s.summary}</p>
                  <Link
                    href={`/services#${s.slug}`}
                    className="mt-6 inline-flex items-center gap-2 font-bold text-hemi-text after:absolute after:inset-0 after:content-['']"
                    aria-label={`Learn more about ${s.title}`}
                  >
                    Learn More
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
        <div className="mt-14 text-center">
          <Link href="/services" className="btn btn-outline-dark">
            Explore All Services <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
