"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function WebsiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="texture-ivory flex min-h-[70vh] items-center justify-center px-6 pt-32 pb-24 text-center">
      <div className="max-w-lg">
        <h1 className="text-3xl font-bold">Something went wrong</h1>
        <p className="mt-4 text-warm-gray">
          We couldn&apos;t load this page. Please try again, or call (207) 631-7411 if the problem continues.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="btn btn-primary">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Try Again
          </button>
          <Link href="/" className="btn btn-outline-dark">Go Home</Link>
        </div>
      </div>
    </section>
  );
}
