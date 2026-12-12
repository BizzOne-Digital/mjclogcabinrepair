import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Home } from "lucide-react";

export const metadata: Metadata = { title: "Page Not Found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="texture-dark flex min-h-dvh items-center justify-center px-6 py-24 text-center">
      <div className="max-w-xl">
        <p className="font-serif text-8xl font-bold text-hemi">404</p>
        <h1 className="mt-4 text-3xl font-bold text-warm-white sm:text-4xl">This page has gone off the trail</h1>
        <p className="mt-4 text-lg text-white/70">The page you&apos;re looking for doesn&apos;t exist or may have moved.</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn btn-primary">
            <Home className="h-4 w-4" aria-hidden="true" /> Back to Home
          </Link>
          <Link href="/contact" className="btn btn-outline-light">
            Contact Us <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </main>
  );
}
