import { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, FileText, Phone } from "lucide-react";
import { safeImage, telHref } from "@/lib/utils";

type Props = {
  eyebrow: string;
  title: string;
  highlight: string;
  text: string;
  image: string;
  imageMobile: string;
  phone: string;
};

/** LCP section: server-rendered, CSS-only entrance so no JS delays first paint. */
export function Hero({ eyebrow, title, highlight, text, image, imageMobile, phone }: Props) {
  const desktop = safeImage(image, "/images/hero/hero-desktop.webp");
  const mobile = safeImage(imageMobile, "/images/hero/hero-mobile.webp");
  const common = { alt: "", fill: true, priority: true, quality: 75, sizes: "100vw" } as const;
  const {
    props: { srcSet: dSet, ...rest },
  } = getImageProps({ ...common, src: desktop });
  const {
    props: { srcSet: mSet },
  } = getImageProps({ ...common, src: mobile });
  const d = { srcSet: dSet };
  const mb = { srcSet: mSet };
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[max(680px,100svh)] items-end overflow-hidden bg-charcoal pt-[120px] md:h-[88vh] md:max-h-[980px] md:min-h-[680px] md:items-center lg:pt-[124px]"
    >
      <div className="absolute inset-0 -z-10 animate-hero-zoom">
        {/* Art direction: portrait image for phones, landscape for larger screens. Only one downloads. */}
        <picture>
          <source media="(min-width: 768px)" srcSet={d.srcSet} sizes="100vw" />
          <source media="(max-width: 767px)" srcSet={mb.srcSet} sizes="100vw" />
          <img {...rest} alt="" className="h-full w-full object-cover object-center md:object-[65%_center]" />
        </picture>
      </div>
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(17_17_16/0.55)_0%,rgb(17_17_16/0.25)_30%,rgb(17_17_16/0.85)_58%,rgb(17_17_16/0.97)_100%)] md:bg-[linear-gradient(90deg,rgb(17_17_16/0.94)_0%,rgb(17_17_16/0.78)_34%,rgb(17_17_16/0.25)_62%,rgb(17_17_16/0.05)_100%)]"
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-charcoal/70 to-transparent" aria-hidden="true" />

      <div className="container-site pb-14 md:pb-0">
        <div className="max-w-[780px]">
          <p className="eyebrow animate-fade-up border-l-[3px] border-hemi pl-3 text-[0.68rem] text-white/90 sm:text-xs">
            {eyebrow}
          </p>
          <h1
            id="hero-title"
            className="mt-5 text-[2.2rem] leading-[1.08] font-bold text-warm-white min-[400px]:text-[2.5rem] sm:text-5xl lg:text-[3.6rem] xl:text-[3.85rem]"
          >
            <span className="block animate-fade-up [animation-delay:120ms]">{title}</span>
            <span className="mt-1 block animate-fade-up text-hemi [animation-delay:260ms]">{highlight}</span>
          </h1>
          <p className="mt-6 max-w-xl animate-fade-up text-base leading-relaxed text-white/85 [animation-delay:380ms] sm:text-lg">
            {text}
          </p>
          <div className="mt-9 flex animate-fade-up flex-col gap-3 [animation-delay:500ms] sm:flex-row sm:gap-4">
            <Link href="/contact#quote-form" className="btn btn-primary">
              <FileText className="h-[18px] w-[18px]" aria-hidden="true" />
              Request a Quote
              <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
            </Link>
            <a href={telHref(phone)} className="btn btn-outline-light">
              <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
              {phone}
            </a>
          </div>
        </div>
      </div>

      <a
        href="#trust"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[0.65rem] font-semibold tracking-[0.25em] text-white/60 uppercase transition-colors hover:text-hemi md:flex"
        aria-label="Scroll to content"
      >
        Scroll
        <ChevronDown className="h-5 w-5 motion-safe:animate-bounce" aria-hidden="true" />
      </a>
    </section>
  );
}
