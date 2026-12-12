import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { safeImage, siteUrl } from "@/lib/utils";

type Props = { title: string; text?: string; image: string; crumb: string; path: string; label?: string };

/** Cinematic inner-page banner with breadcrumbs and BreadcrumbList structured data. */
export function PageHero({ title, text, image, crumb, path, label }: Props) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl("/") },
      { "@type": "ListItem", position: 2, name: crumb, item: siteUrl(path) },
    ],
  };
  return (
    <section className="relative isolate flex min-h-[420px] items-end overflow-hidden bg-charcoal pt-[74px] pb-14 sm:min-h-[480px] lg:min-h-[540px] lg:pt-[124px] lg:pb-20">
      <Image src={safeImage(image, "/images/banners/about-banner.webp")} alt="" fill priority sizes="100vw" className="-z-10 animate-hero-zoom object-cover" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(17_17_16/0.92),rgb(17_17_16/0.6)_60%,rgb(17_17_16/0.35)),linear-gradient(0deg,rgb(17_17_16/0.7),transparent_50%)]" aria-hidden="true" />
      <div className="container-site">
        <nav aria-label="Breadcrumb" className="animate-fade-up">
          <ol className="flex items-center gap-2 text-sm text-white/70">
            <li>
              <Link href="/" className="hover:text-hemi">Home</Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-4 w-4" />
            </li>
            <li aria-current="page" className="font-semibold text-hemi">{crumb}</li>
          </ol>
        </nav>
        {label && <p className="eyebrow mt-6 animate-fade-up text-hemi [animation-delay:100ms]"><span className="accent-line" aria-hidden="true" />{label}</p>}
        <h1 className="mt-4 max-w-3xl animate-fade-up text-4xl leading-[1.1] font-bold text-warm-white [animation-delay:150ms] sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {text && <p className="mt-5 max-w-2xl animate-fade-up text-lg leading-relaxed text-white/80 [animation-delay:250ms]">{text}</p>}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </section>
  );
}
