"use client";

import { useRef } from "react";
import { X } from "lucide-react";

export function PrivacyDialog({ email }: { email: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="underline-offset-4 hover:text-hemi hover:underline">
        Privacy Notice
      </button>
      <dialog
        ref={ref}
        aria-labelledby="privacy-title"
        className="m-auto w-[min(92vw,640px)] rounded-xl bg-ivory p-0 text-ink shadow-2xl backdrop:bg-black/70"
        onClick={(e) => e.target === ref.current && ref.current?.close()}
      >
        <div className="p-7 sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <h2 id="privacy-title" className="text-2xl font-bold">Privacy Notice</h2>
            <button type="button" onClick={() => ref.current?.close()} aria-label="Close privacy notice" className="rounded-md p-1 hover:bg-beige">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-5 space-y-4 text-[0.95rem] leading-relaxed text-ink/80">
            <p>
              When you submit a quote request, we collect the details you provide: your name, email address, phone number,
              property location, the service you are interested in, and your project description.
            </p>
            <p>
              This information is used only to respond to your inquiry and discuss your project. It is not sold or shared with
              third parties for marketing.
            </p>
            <p>
              To ask about or request removal of your information, email{" "}
              <a className="font-semibold text-hemi-text underline" href={`mailto:${email}`}>{email}</a>.
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
