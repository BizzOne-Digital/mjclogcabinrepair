"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { GalleryData } from "@/config/site";
import { cn, safeImage } from "@/lib/utils";

const SPANS = [
  "sm:col-span-2 sm:row-span-2",
  "",
  "sm:row-span-2",
  "",
  "",
  "sm:col-span-2",
  "",
  "",
];

export function Gallery({ items }: { items: GalleryData[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const touchX = useRef<number | null>(null);

  const close = useCallback(() => setIndex(null), []);
  const step = useCallback((dir: 1 | -1) => setIndex((i) => (i === null ? i : (i + dir + items.length) % items.length)), [items.length]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (index !== null && !d.open) d.showModal();
    if (index === null && d.open) {
      d.close();
      lastTrigger.current?.focus();
    }
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, step]);

  if (!items.length) return null;
  const current = index !== null ? items[index] : null;
  const showNote = items.some((i) => i.illustrative);

  return (
    <>
      <ul className="grid auto-rows-[220px] grid-cols-1 gap-4 sm:auto-rows-[200px] sm:grid-cols-2 lg:auto-rows-[230px] lg:grid-cols-4">
        {items.map((item, i) => (
          <li key={item.image + i} className={cn("relative", SPANS[i % SPANS.length])}>
            <button
              type="button"
              onClick={(e) => {
                lastTrigger.current = e.currentTarget;
                setIndex(i);
              }}
              className="group relative block h-full w-full overflow-hidden rounded-[10px] bg-beige text-left"
              aria-label={`View larger: ${item.title}`}
            >
              <Image
                src={safeImage(item.image, "/images/gallery/cabin-02.webp")}
                alt={item.alt}
                fill
                sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                <span>
                  {item.category && (
                    <span className="block text-[0.7rem] font-bold tracking-[0.2em] text-hemi uppercase">{item.category}</span>
                  )}
                  <span className="mt-1 block font-serif text-lg font-semibold text-white">{item.title}</span>
                </span>
                <Expand className="h-5 w-5 shrink-0 translate-y-2 text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100" aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {showNote && (
        <p className="mt-5 text-center text-sm text-warm-gray">
          Images are illustrative of the services offered and are not presented as completed MJC client projects.
        </p>
      )}

      <dialog
        ref={dialogRef}
        onClose={close}
        onCancel={close}
        aria-label={current ? `Image: ${current.title}` : "Image viewer"}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 backdrop:bg-black/90"
      >
        {current && (
          <div
            className="relative flex h-full w-full items-center justify-center"
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            <figure className="relative h-[78vh] w-[92vw] max-w-6xl">
              <Image key={current.image} src={safeImage(current.image, "/images/gallery/cabin-02.webp")} alt={current.alt} fill sizes="92vw" className="animate-fade-up object-contain" />
              <figcaption className="absolute inset-x-0 -bottom-12 text-center text-white/80">
                <span className="font-serif text-lg text-white">{current.title}</span>
                <span className="ml-3 text-sm">
                  {index! + 1} / {items.length}
                </span>
              </figcaption>
            </figure>
            <button type="button" onClick={close} aria-label="Close image viewer" className="absolute top-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-hemi">
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => step(-1)} aria-label="Previous image" className="absolute left-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-hemi sm:left-6">
              <ChevronLeft className="h-7 w-7" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next image" className="absolute right-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-hemi sm:right-6">
              <ChevronRight className="h-7 w-7" aria-hidden="true" />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
