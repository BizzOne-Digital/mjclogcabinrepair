import Image from "next/image";
import { Quote } from "lucide-react";
import type { PublicTestimonial } from "@/lib/data/public";
import { Stars } from "@/components/shared/stars";
import { formatDate, safeImage } from "@/lib/utils";

export function TestimonialCard({ t }: { t: PublicTestimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-[10px] border border-beige bg-white p-7 shadow-warm">
      <Quote className="h-8 w-8 fill-hemi text-hemi" aria-hidden="true" />
      <blockquote className="mt-4 flex-1 leading-relaxed text-ink/85">&ldquo;{t.text}&rdquo;</blockquote>
      <figcaption className="mt-6 flex items-center gap-4 border-t border-beige pt-5">
        {t.photo && safeImage(t.photo, "") ? (
          <Image src={safeImage(t.photo, "")} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
        ) : (
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-charcoal font-serif text-lg font-bold text-hemi" aria-hidden="true">
            {t.name.charAt(0)}
          </span>
        )}
        <div className="min-w-0">
          <p className="font-bold">{t.name}</p>
          <p className="text-sm text-warm-gray">
            {[t.service, t.date && formatDate(t.date)].filter(Boolean).join(" · ")}
          </p>
        </div>
        <Stars rating={t.rating} className="ml-auto" />
      </figcaption>
    </figure>
  );
}
