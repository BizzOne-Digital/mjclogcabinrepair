"use client";

import { ArrowUp } from "lucide-react";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
      className="group inline-flex items-center gap-2 font-semibold text-white transition-colors hover:text-hemi"
    >
      Back to top
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-hemi text-white transition-transform group-hover:-translate-y-1">
        <ArrowUp className="h-4 w-4" aria-hidden="true" />
      </span>
    </button>
  );
}
