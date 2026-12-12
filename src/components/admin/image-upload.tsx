"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { prepareImage, uploadImage } from "@/lib/uploads/client";
import type { UploadFolder } from "@/lib/uploads/validate";
import { cn } from "@/lib/utils";
import { useToast } from "./toast";

type Props = {
  value: string;
  onChange: (url: string) => void;
  /** Called with each URL uploaded in this session that was not saved yet (for cleanup on cancel/failure). */
  onUploaded?: (url: string) => void;
  folder: UploadFolder;
  label: string;
  fallback?: string;
};

export function ImageUpload({ value, onChange, onUploaded, folder, label, fallback }: Props) {
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");
  const preview = value || fallback || "";

  async function handle(file: File | undefined) {
    if (!file) return;
    setError("");
    setBusy(true);
    setProgress(0);
    try {
      const prepared = await prepareImage(file);
      const res = await uploadImage(prepared, folder, setProgress);
      onUploaded?.(res.url);
      onChange(res.url);
      toast("success", "Image uploaded. Remember to save your changes.");
    } catch (e) {
      const msg = (e as Error).message;
      setError(msg);
      toast("error", msg);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold text-zinc-800" id={`${inputId}-label`}>
        {label}
      </span>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handle(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "relative overflow-hidden rounded-lg border-2 border-dashed transition-colors",
          drag ? "border-hemi bg-orange-50" : "border-zinc-300 bg-zinc-50",
        )}
      >
        {preview ? (
          <div className="relative aspect-[16/9] w-full">
            <Image src={preview} alt="" fill sizes="480px" className={cn("object-cover", !value && "opacity-50")} unoptimized={preview.startsWith("/api/uploads/")} />
            {!value && <span className="absolute top-2 left-2 rounded bg-black/60 px-2 py-1 text-xs text-white">Default image</span>}
          </div>
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 text-zinc-500">
            <UploadCloud className="h-8 w-8" aria-hidden="true" />
            <span className="text-sm font-medium">Click or drag an image here</span>
            <span className="text-xs">JPEG, PNG, WebP, or AVIF up to 8 MB</span>
          </button>
        )}
        {busy && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/85" role="status">
            <Loader2 className="h-7 w-7 animate-spin text-hemi" aria-hidden="true" />
            <span className="text-sm font-semibold">{progress < 100 ? `Uploading ${progress}%` : "Processing..."}</span>
            <span className="h-1.5 w-40 overflow-hidden rounded-full bg-zinc-200">
              <span className="block h-full bg-hemi transition-[width]" style={{ width: `${progress}%` }} />
            </span>
          </div>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        aria-labelledby={`${inputId}-label`}
        onChange={(e) => handle(e.target.files?.[0])}
      />
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-zinc-50">
          {value ? <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> : <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />}
          {value ? "Replace" : "Upload"}
        </button>
        {value && (
          <button type="button" disabled={busy} onClick={() => onChange("")} className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
          </button>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">{error}</p>}
    </div>
  );
}
