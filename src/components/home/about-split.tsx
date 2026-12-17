import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CircleCheck } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { safeImage } from "@/lib/utils";

const POINTS = [
  "Experience dating back to 1988",
  "Hands-on, owner-operated business",
  "Personalized approach",
  "Attention to detail",
  "Construction, restoration, and maintenance",
];

export function AboutSplit({ title, text, image }: { title: string; text: string; image: string }) {
  return (
    <section aria-labelledby="about-heading" className="texture-dark overflow-hidden">
      <div className="grid lg:grid-cols-2">
        <div className="relative min-h-[360px] sm:min-h-[460px] lg:min-h-[640px]">
          <Image
            src={safeImage(image, "/images/about/maxime.webp")}
            alt="Maxime Chausse, owner of MJC Construction & Log Cabin Repairs"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[center_20%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-charcoal-2/90 max-lg:bg-gradient-to-b max-lg:to-charcoal-2" aria-hidden="true" />
        </div>
        <div className="container-site flex items-center py-16 lg:!pl-16 lg:!pr-[clamp(1.25rem,5vw,6rem)] lg:py-24">
          <div className="grid gap-12 xl:grid-cols-[1.35fr_1fr] xl:gap-12">
            <Reveal>
              <p className="eyebrow text-hemi">
                <span className="accent-line" aria-hidden="true" /> About Us
              </p>
              <h2 id="about-heading" className="mt-4 text-3xl leading-tight font-bold text-warm-white sm:text-4xl lg:text-[2.6rem]">
                {title}
              </h2>
              <div className="mt-6 space-y-4 leading-relaxed text-white/75">
                {text.split(/\n\s*\n/).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <Link href="/about" className="btn btn-primary mt-9">
                More About Us <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
            <Reveal delay={0.15} className="xl:border-l xl:border-white/15 xl:pl-10">
              <ul className="space-y-5">
                {POINTS.map((p) => (
                  <li key={p} className="flex items-start gap-3 font-semibold text-white">
                    <CircleCheck className="mt-0.5 h-6 w-6 shrink-0 text-hemi" strokeWidth={1.75} aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
