"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PublicTestimonial } from "@/lib/data/public";
import { TestimonialCard } from "./testimonial-card";

/** Native scroll-snap carousel: smooth, touch-friendly, no heavy JS. */
export function TestimonialCarousel({ items }: { items: PublicTestimonial[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      setAtStart(el.scrollLeft < 8);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 8);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 360) + 24), behavior: "smooth" });
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Client testimonials">
      <ul
        ref={track}
        tabIndex={0}
        aria-label="Testimonials, scroll horizontally"
        className="-mx-2 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-2 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((t, i) => (
          <li
            key={t.id}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${items.length}`}
            className="w-[88%] shrink-0 snap-start sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
          >
            <TestimonialCard t={t} />
          </li>
        ))}
      </ul>
      {items.length > 1 && (
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={() => scroll(-1)} disabled={atStart} aria-label="Previous testimonials" className="flex h-11 w-11 items-center justify-center rounded-full border border-charcoal/20 transition-colors hover:border-hemi hover:bg-hemi hover:text-white disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-current">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scroll(1)} disabled={atEnd} aria-label="Next testimonials" className="flex h-11 w-11 items-center justify-center rounded-full border border-charcoal/20 transition-colors hover:border-hemi hover:bg-hemi hover:text-white disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-current">
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
