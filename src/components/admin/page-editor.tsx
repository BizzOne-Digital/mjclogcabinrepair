"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { savePageContent } from "@/actions/admin";
import { discardUpload } from "@/lib/uploads/client";
import { ImageUpload } from "./image-upload";
import { useToast } from "./toast";

const LABELS: Record<string, string> = {
  seoTitle: "SEO title",
  seoDescription: "SEO meta description",
};

const human = (k: string) =>
  LABELS[k] ?? k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).replace("Cta", "CTA");

export function PageEditor({ page, initial, defaults }: { page: string; initial: Record<string, string>; defaults: Record<string, string> }) {
  const toast = useToast();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const uploads = useRef<string[]>([]);
  const cls = "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-hemi focus:ring-2 focus:ring-hemi/20 focus:outline-none";

  const keys = Object.keys(defaults);
  const seo = keys.filter((k) => k.startsWith("seo"));
  const images = keys.filter((k) => /Image/.test(k));
  const text = keys.filter((k) => !seo.includes(k) && !images.includes(k));

  const field = (k: string) => {
    const long = (defaults[k]?.length ?? 0) > 90 || k.toLowerCase().includes("text") || k.toLowerCase().includes("description");
    const id = `pc-${k}`;
    return (
      <div key={k}>
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{human(k)}</label>
        {long ? (
          <textarea id={id} rows={k.includes("Text") && defaults[k].length > 300 ? 7 : 3} value={values[k] ?? ""} onChange={(e) => setValues({ ...values, [k]: e.target.value })} className={cls} aria-invalid={errors[k] ? true : undefined} />
        ) : (
          <input id={id} value={values[k] ?? ""} onChange={(e) => setValues({ ...values, [k]: e.target.value })} className={cls} aria-invalid={errors[k] ? true : undefined} />
        )}
        {k === "seoDescription" && <p className="mt-1 text-xs text-zinc-500">{(values[k] ?? "").length} characters (aim for 120 to 160)</p>}
        {errors[k] && <p className="mt-1 text-xs text-red-600" role="alert">{errors[k]}</p>}
        {!values[k] && <p className="mt-1 text-xs text-zinc-500">Empty fields use the default text.</p>}
      </div>
    );
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await savePageContent(page, values);
          if (res.ok) {
            const kept = new Set(images.map((k) => values[k]));
            uploads.current.filter((u) => !kept.has(u)).forEach(discardUpload);
            uploads.current = [];
            setErrors({});
            toast("success", "Page content saved and published.");
          } else {
            setErrors(res.fieldErrors ?? {});
            toast("error", res.error);
          }
        });
      }}
      className="space-y-6"
    >
      <section className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
        <h2 className="mb-4 font-sans font-bold">Text content</h2>
        <div className="grid gap-5">{text.map(field)}</div>
      </section>
      {images.length > 0 && (
        <section className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
          <h2 className="mb-4 font-sans font-bold">Images</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {images.map((k) => (
              <div key={k}>
                <ImageUpload
                  label={human(k)}
                  folder="pages"
                  value={values[k] === defaults[k] ? "" : values[k] ?? ""}
                  fallback={defaults[k]}
                  onUploaded={(u) => uploads.current.push(u)}
                  onChange={(u) => setValues({ ...values, [k]: u })}
                />
                {errors[k] && <p className="mt-1 text-xs text-red-600">{errors[k]}</p>}
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-zinc-500">Removing an image restores the bundled default image.</p>
        </section>
      )}
      <section className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
        <h2 className="mb-4 font-sans font-bold">SEO metadata</h2>
        <div className="grid gap-5">{seo.map(field)}</div>
      </section>
      <div className="sticky bottom-4 flex justify-end">
        <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-lg bg-hemi px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-hemi-hover disabled:opacity-60">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
          Save changes
        </button>
      </div>
    </form>
  );
}
