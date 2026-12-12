"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import type { FaqData } from "@/config/site";
import { cn } from "@/lib/utils";

/** Accessible accordion (button + region). Height animates via CSS grid rows. */
export function FaqAccordion({ items }: { items: Pick<FaqData, "question" | "answer">[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <div className="divide-y divide-beige overflow-hidden rounded-[10px] border border-beige bg-white">
      {items.map((f, i) => {
        const isOpen = open === i;
        const btn = `${base}-b${i}`;
        const panel = `${base}-p${i}`;
        return (
          <div key={f.question}>
            <h3 className="font-sans">
              <button
                id={btn}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left text-[1.05rem] font-bold transition-colors hover:text-hemi-text sm:px-8"
              >
                {f.question}
                <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300", isOpen ? "rotate-45 border-hemi bg-hemi text-white" : "border-beige text-hemi-text")}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </h3>
            <div
              id={panel}
              role="region"
              aria-labelledby={btn}
              className={cn("grid transition-[grid-template-rows] duration-400 ease-out", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <p className="px-6 pb-6 leading-relaxed text-warm-gray sm:px-8">{f.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
