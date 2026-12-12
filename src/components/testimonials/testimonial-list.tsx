"use client";

import { useMemo, useState } from "react";
import type { PublicTestimonial } from "@/lib/data/public";
import { TestimonialCard } from "./testimonial-card";
import { cn } from "@/lib/utils";

const PAGE = 9;

export function TestimonialList({ items }: { items: PublicTestimonial[] }) {
  const [filter, setFilter] = useState("All");
  const [visible, setVisible] = useState(PAGE);
  const services = useMemo(() => Array.from(new Set(items.map((i) => i.service).filter(Boolean))), [items]);
  const filtered = filter === "All" ? items : items.filter((i) => i.service === filter);
  const showFilter = services.length > 1 && items.length >= 4;

  return (
    <div>
      {showFilter && (
        <div role="group" aria-label="Filter by service" className="mb-10 flex flex-wrap justify-center gap-2">
          {["All", ...services].map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={filter === s}
              onClick={() => {
                setFilter(s);
                setVisible(PAGE);
              }}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                filter === s ? "border-hemi bg-hemi text-white" : "border-beige bg-white hover:border-hemi",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      <ul className="grid gap-7 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {filtered.slice(0, visible).map((t) => (
          <li key={t.id}>
            <TestimonialCard t={t} />
          </li>
        ))}
      </ul>
      {visible < filtered.length && (
        <div className="mt-12 text-center">
          <button type="button" onClick={() => setVisible((v) => v + PAGE)} className="btn btn-outline-dark">
            Load More Reviews
          </button>
        </div>
      )}
    </div>
  );
}
