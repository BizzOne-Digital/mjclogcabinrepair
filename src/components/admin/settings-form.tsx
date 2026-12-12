"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import type { SiteSettingsData } from "@/config/site";
import { saveSettings } from "@/actions/admin";
import { discardUpload } from "@/lib/uploads/client";
import { ImageUpload } from "./image-upload";
import { useToast } from "./toast";

const FIELDS: { k: keyof SiteSettingsData; label: string; long?: boolean; help?: string }[] = [
  { k: "businessName", label: "Business name" },
  { k: "tagline", label: "Tagline" },
  { k: "phone", label: "Phone number", help: "Used in the header, buttons, and click-to-call links." },
  { k: "email", label: "Email address" },
  { k: "serviceArea", label: "Service area" },
  { k: "footerText", label: "Footer introduction", long: true },
  { k: "facebookUrl", label: "Facebook URL", help: "Leave blank to hide the icon." },
  { k: "instagramUrl", label: "Instagram URL", help: "Leave blank to hide the icon." },
  { k: "youtubeUrl", label: "YouTube URL", help: "Leave blank to hide the icon." },
];

export function SettingsForm({ initial }: { initial: SiteSettingsData }) {
  const toast = useToast();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const uploads = useRef<string[]>([]);
  const cls = "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-hemi focus:ring-2 focus:ring-hemi/20 focus:outline-none";
  return (
    <form
      className="grid gap-6 xl:grid-cols-[1.5fr_1fr]"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await saveSettings(v);
          if (res.ok) {
            uploads.current.filter((u) => u !== v.logoUrl).forEach(discardUpload);
            uploads.current = [];
            setErrors({});
            toast("success", "Settings saved.");
          } else {
            setErrors(res.fieldErrors ?? {});
            toast("error", res.error);
          }
        });
      }}
    >
      <section className="grid gap-5 rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
        {FIELDS.map(({ k, label, long, help }) => (
          <div key={k}>
            <label htmlFor={`s-${k}`} className="mb-1.5 block text-sm font-semibold">{label}</label>
            {long ? (
              <textarea id={`s-${k}`} rows={3} value={String(v[k])} onChange={(e) => setV({ ...v, [k]: e.target.value })} className={cls} />
            ) : (
              <input id={`s-${k}`} value={String(v[k])} onChange={(e) => setV({ ...v, [k]: e.target.value })} className={cls} aria-invalid={errors[k] ? true : undefined} />
            )}
            {errors[k] ? <p className="mt-1 text-xs text-red-600" role="alert">{errors[k]}</p> : help && <p className="mt-1 text-xs text-zinc-500">{help}</p>}
          </div>
        ))}
        <label className="flex items-start gap-3 rounded-lg border border-zinc-200 p-3">
          <input type="checkbox" checked={v.showMobileActionBar} onChange={(e) => setV({ ...v, showMobileActionBar: e.target.checked })} className="mt-0.5 h-4 w-4 accent-[#F86A00]" />
          <span className="text-sm font-semibold">Show mobile Call / Quote action bar</span>
        </label>
      </section>
      <div className="space-y-6">
        <section className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
          <ImageUpload label="Business logo" folder="misc" value={v.logoUrl} onUploaded={(u) => uploads.current.push(u)} onChange={(u) => setV({ ...v, logoUrl: u })} />
          <p className="mt-3 text-xs text-zinc-500">Upload the official logo (transparent PNG or WebP works best). Without a logo, the site shows a branded text mark.</p>
          {errors.logoUrl && <p className="mt-1 text-xs text-red-600">{errors.logoUrl}</p>}
        </section>
        <button type="submit" disabled={pending} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-hemi px-5 py-2.5 text-sm font-semibold text-white hover:bg-hemi-hover disabled:opacity-60">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />} Save settings
        </button>
      </div>
    </form>
  );
}
