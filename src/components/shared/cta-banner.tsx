import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { Reveal } from "./reveal";
import { safeImage, telHref } from "@/lib/utils";

type Props = { title: string; text: string; image?: string; phone: string };

export function CtaBanner({ title, text, image, phone }: Props) {
  return (
    <section aria-labelledby="cta-heading" className="relative isolate overflow-hidden bg-charcoal py-24 lg:py-32">
      <Image
        src={safeImage(image, "/images/backgrounds/cta-sunset.webp")}
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(17_17_16/0.92),rgb(17_17_16/0.7)_55%,rgb(17_17_16/0.55))]" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1 bg-gradient-to-r from-transparent via-hemi to-transparent" aria-hidden="true" />
      <div className="container-site">
        <Reveal className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow text-hemi">
              <span className="accent-line" aria-hidden="true" /> Free Consultation
            </p>
            <h2 id="cta-heading" className="mt-4 text-3xl leading-tight font-bold text-warm-white sm:text-4xl lg:text-5xl">
              {title}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-white/80">{text}</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col xl:flex-row">
            <Link href="/contact#quote-form" className="btn btn-primary">
              Request a Quote <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
            </Link>
            <a href={telHref(phone)} className="btn btn-outline-light">
              <Phone className="h-4 w-4" aria-hidden="true" /> Call {phone}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
